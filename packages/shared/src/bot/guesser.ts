// SPDX-License-Identifier: AGPL-3.0-only
//
// The bot Guesser (BOTS §4): one card at a time, or the end of the turn.
//
// It is asked again before every card and keeps nothing between two calls, because the room may
// be put to sleep in the middle of a turn. What happened earlier it reads from the game's log.

import { createRng, type Rng } from '../rules/rng.ts';
import type { CardKind, Game, Team } from '../rules/types.ts';
import { findWord, similarity, type BotData } from './data.ts';
import type { GuesserLevel } from './levels.ts';

/**
 * What the Guesser reads of the game: what a human Guesser's screen shows. The card map is not
 * here, nor the cards a bot Hinter meant, so the bot cannot use them (HN-BOT-3).
 */
export interface GuesserGame {
  words: readonly string[];
  revealed: readonly (CardKind | null)[];
  turn: Team;
  phase: Game['phase'];
  log: readonly { team: Team; word: string; count: number; reveals: readonly number[] }[];
}

/** That part of a game, copied field by field so that nothing secret comes along. */
export const seenByGuesser = (game: Game): GuesserGame => ({
  words: game.words,
  revealed: game.revealed,
  turn: game.turn,
  phase: game.phase,
  log: game.log.map(({ team, word, count, reveals }) => ({ team, word, count, reveals })),
});

export type BotGuess = { t: 'reveal'; card: number } | { t: 'endTurn' };

/** How close a word of the data is to a card of the board. */
type Near = (word: number, card: number) => number;

/** A hint the bot knows, and how many of its cards are still to be found. */
interface Unfinished {
  word: number;
  left: number;
}

/** Chance that stays the same through one turn of one game (FNV-1a over the board and the turn). */
function turnRng(game: GuesserGame): Rng {
  const text = `${game.log.length} ${game.words.join(' ')}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return createRng(hash);
}

/**
 * The team's earlier hints that the bot knows and whose cards are not all found.
 *
 * A hint's own cards are the first ones found under it, up to its number. A card found past that
 * number, or under a word the bot does not know, was found for an earlier hint: the one it fits
 * best.
 */
function unfinished(game: GuesserGame, data: BotData, near: Near): Unfinished[] {
  const hints: Unfinished[] = [];
  for (const entry of game.log.slice(0, -1)) {
    if (entry.team !== game.turn) continue;
    const word = findWord(data, entry.word);
    const found = entry.reveals.filter((card) => game.revealed[card] === game.turn);
    const own = word === undefined ? 0 : Math.min(found.length, entry.count);
    for (const card of found.slice(own)) {
      let from: Unfinished | undefined;
      for (const hint of hints) {
        if (hint.left > 0 && (!from || near(hint.word, card) > near(from.word, card))) from = hint;
      }
      if (from) from.left--;
    }
    if (word !== undefined) hints.push({ word, left: entry.count - own });
  }
  return hints.filter((hint) => hint.left > 0);
}

/**
 * The Guesser's next move for the team whose turn it is, or null when it is not time to guess.
 * Pure: the same game, data and level always give the same move, also on Easy, whose mistakes
 * come from the board and the turn.
 *
 * The first card of a turn is opened whatever its score, because the rules let a turn end only
 * after a card (design §4).
 */
export function botGuess(game: GuesserGame, data: BotData, level: GuesserLevel): BotGuess | null {
  const entry = game.log[game.log.length - 1];
  const hidden = game.words.map((_, card) => card).filter((card) => game.revealed[card] === null);
  if (game.phase !== 'guess' || !entry || hidden.length === 0) return null;

  const ids = game.words.map((word) => data.ids.get(word));
  // A card the data does not know is the last one the bot would open.
  const near: Near = (word, card) => {
    const id = ids[card];
    return id === undefined ? -Infinity : similarity(data, word, id);
  };
  /** The hidden card with the highest score; of two such cards, the first on the board. */
  const best = (score: (card: number) => number): { card: number; score: number } =>
    hidden
      .map((card) => ({ card, score: score(card) }))
      .reduce((a, b) => (b.score > a.score ? b : a));
  /** The hidden card that fits one of the earlier hints best, or null when there is no such hint. */
  const forEarlier = (): { card: number; score: number } | null => {
    const hints = unfinished(game, data, near);
    if (hints.length === 0) return null;
    return best((card) => Math.max(...hints.map((hint) => near(hint.word, card))));
  };
  const reveal = (card: number): BotGuess => ({ t: 'reveal', card });
  const opened = entry.reveals.length;

  // Step 1. A hint the bot does not know (its Hinter was warned, HN-BOT-7): one card for the
  // earlier hints, or any card, and then the turn ends.
  const hint = findWord(data, entry.word);
  if (hint === undefined) {
    if (opened > 0) return { t: 'endTurn' };
    const guess = forEarlier();
    return reveal(guess ? guess.card : hidden[Math.floor(turnRng(game)() * hidden.length)]!);
  }

  // Steps 2 and 3. The closest card, while the number is not reached and the card is close enough.
  if (opened < entry.count) {
    let score = (card: number): number => near(hint, card);
    if (level.noise > 0) {
      // Easy misjudges each card, and in the same way every time it is asked in this turn.
      const rng = turnRng(game);
      const off = game.words.map(
        () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng()),
      );
      score = (card) => near(hint, card) + level.noise * off[card]!;
    }
    const next = best(score);
    if (opened === 0) return reveal(next.card);
    const before = score(entry.reveals[opened - 1]!);
    const tooFar = next.score < level.tau || next.score < before - level.delta;
    return tooFar ? { t: 'endTurn' } : reveal(next.card);
  }

  // The number is reached. Hard may open one card more, for an earlier hint.
  if (level.extra === null) return { t: 'endTurn' };
  const extra = forEarlier();
  return extra && extra.score >= level.extra ? reveal(extra.card) : { t: 'endTurn' };
}
