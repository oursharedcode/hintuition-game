// SPDX-License-Identifier: AGPL-3.0-only
//
// The bot Hinter (BOTS §3): a word, a number, and the cards it means.
//
// BOTS §3 says what the answer is. The work is done in another order here, because a room has
// little CPU time (design §10): the similarities of every word worth saying to every hidden card
// go into one flat table, a word's best cards are found without sorting, and the rules about the
// word itself, which are slow, are asked only of the word that would win.

import { checkHint, normalizeWord } from '../rules/hint.ts';
import type { Game } from '../rules/types.ts';
import { SIM_UNIT, type BotData } from './data.ts';
import { formOfCard } from './forms.ts';
import type { HinterLevel } from './levels.ts';

/** What the Hinter reads of the game. Unlike a Guesser, it knows the map. */
export type HinterGame = Pick<Game, 'words' | 'map' | 'revealed' | 'turn' | 'phase' | 'log'>;

export interface BotHint {
  word: string;
  count: number;
  /** The cards the hint means, the closest first (HN-BOT-8). */
  intended: number[];
}

/** A hidden card, as a column of the table. */
interface Column {
  card: number;
  /** Its row in the data's lists of close words. */
  row: number;
  /** How much closer than this card a meant card must be, in `SIM_UNIT`s. */
  margin: number;
}

/** In the table: the word is not among the close words of this card of the team's own. */
const UNLISTED = -128;
/** A word's slot before it has one, and the slot of a word on a hidden card, which is never said. */
const NO_SLOT = -1;
const ON_BOARD = -2;

/**
 * The start that a hint may not share with a hidden card (BOTS §3, step 1): five letters, or two
 * characters in Japanese and Chinese. A letter counts with its marks. This is a pattern and not
 * the rules' own way of counting letters, which takes twenty times as long.
 */
const START = /^(?:\P{M}\p{M}*){5}/u;
const START_CJK = /^(?:\P{M}\p{M}*){2}/u;

/** That start of a word, or null when the word is shorter. */
const startOf = (word: string, lang: string): string | null =>
  (lang === 'ja' || lang === 'zh' ? START_CJK : START).exec(word)?.[0] ?? null;

/**
 * The hint of the team whose turn it is, or null when it is not time for a hint. Pure: the same
 * game, data and level always give the same hint.
 *
 * It is null too when no word is left to say, which the real data cannot come to: every card has
 * 1,500 close words, and a game uses up a few dozen.
 */
export function botHint(game: HinterGame, data: BotData, level: HinterLevel): BotHint | null {
  if (game.phase !== 'hint') return null;
  const { closeIds, closeSims, listed } = data;

  // The hidden cards that the data knows: the team's own, then the ones to keep away from.
  const own: Column[] = [];
  const others: Column[] = [];
  const slots = new Int32Array(data.words.length).fill(NO_SLOT);
  game.words.forEach((word, card) => {
    const row = data.rows.get(word);
    if (game.revealed[card] !== null || row === undefined) return;
    slots[data.ids.get(word)!] = ON_BOARD;
    const kind = game.map[card]!;
    if (kind === game.turn) {
      own.push({ card, row, margin: 0 });
    } else {
      const margin =
        kind === 'trap' ? level.mTrap : kind === 'neutral' ? level.mNeutral : level.mOpponent;
      others.push({ card, row, margin: margin * SIM_UNIT });
    }
  });
  const columns = [...own, ...others];
  const width = columns.length;

  // Steps 1 and 2. A word worth saying is a close word of one of the team's cards, and it gets a
  // row: its similarity to every hidden card. Where a card does not list the word, the card's
  // floor stands for a card to keep away from, since the real value can only be lower. For a card
  // of the team's own that would be a hope, not a caution, so such a card is not meant at all.
  const blank = Int8Array.from(columns, (column, j) =>
    j < own.length ? UNLISTED : closeSims[(column.row + 1) * listed - 1]!,
  );
  const table = new Int8Array(own.length * listed * width);
  const candidates: number[] = [];
  columns.forEach((column, j) => {
    const from = column.row * listed;
    for (let i = 0; i < listed; i++) {
      const id = closeIds[from + i]!;
      let slot = slots[id]!;
      if (slot === NO_SLOT && j < own.length) {
        slot = candidates.length;
        slots[id] = slot;
        candidates.push(id);
        table.set(blank, slot * width);
      }
      if (slot >= 0) table[slot * width + j] = closeSims[from + i]!;
    }
  });

  // Steps 3 to 6. `judge` weighs a word: its score when it means cards (step 5), and when it
  // means none, how far its closest card is from the danger (step 6). It leaves the cards the
  // word means in `top`, the closest first, and their number in `count`.
  const scores = new Float64Array(candidates.length);
  const margins = new Float64Array(candidates.length);
  const tau = level.tau * SIM_UNIT;
  const top = new Int32Array(level.kMax);
  let count = 0;
  const judge = (slot: number): void => {
    const base = slot * width;
    let danger = -SIM_UNIT;
    for (let j = own.length; j < width; j++) {
      const near = table[base + j]! + columns[j]!.margin;
      if (near > danger) danger = near;
    }
    let good = 0;
    let closest = 0;
    for (let j = 0; j < own.length; j++) {
      const sim = table[base + j]!;
      if (sim > table[base + closest]!) closest = j;
      if (sim === UNLISTED || sim < tau || sim <= danger) continue;
      // Into its place among the best so far. When they are full, the last of them drops out.
      let at = Math.min(good, top.length);
      while (at > 0 && table[base + top[at - 1]!]! < sim) {
        if (at < top.length) top[at] = top[at - 1]!;
        at--;
      }
      if (at < top.length) top[at] = j;
      good++;
    }
    if (good === 0) {
      count = 1;
      top[0] = closest;
      scores[slot] = -Infinity;
      margins[slot] = table[base + closest]! - danger;
      return;
    }
    count = Math.min(good, top.length);
    const weakest = table[base + top[count - 1]!]!;
    const common = 1 - candidates[slot]! / data.words.length;
    scores[slot] = count + (level.lambda * (weakest - danger)) / SIM_UNIT + level.mu * common;
    margins[slot] = -Infinity;
  };
  for (let slot = 0; slot < candidates.length; slot++) judge(slot);

  // The rest of step 1, the rules about the word itself: not a hint of this game already, not a
  // form of a hidden card (the same start counts as one), and what the rules ask of any hint.
  const said = new Set(game.log.map((entry) => normalizeWord(entry.word)));
  const hidden = game.words.filter((_, card) => game.revealed[card] === null);
  const starts = new Set(hidden.map((word) => startOf(normalizeWord(word), data.lang)));
  starts.delete(null);
  const isForm = formOfCard(data, hidden);
  const allowed = (word: string): boolean => {
    const plain = normalizeWord(word);
    if (said.has(plain) || starts.has(startOf(plain, data.lang))) return false;
    return !isForm(word) && checkHint(word, game, data.lang).ok;
  };

  /** The word with the highest value that the rules allow. Of two such words, the more common. */
  const choose = (values: Float64Array): BotHint | null => {
    for (;;) {
      let best = -1;
      for (let slot = 0; slot < values.length; slot++) {
        const better =
          best < 0 ||
          values[slot]! > values[best]! ||
          (values[slot] === values[best] && candidates[slot]! < candidates[best]!);
        if (better) best = slot;
      }
      if (best < 0 || values[best] === -Infinity) return null;
      const word = data.words[candidates[best]!]!;
      if (allowed(word)) {
        judge(best);
        return { word, count, intended: Array.from(top.subarray(0, count), (j) => own[j]!.card) };
      }
      values[best] = -Infinity;
    }
  };
  // Step 6 only when no word that means a card is allowed.
  return choose(scores) ?? choose(margins);
}
