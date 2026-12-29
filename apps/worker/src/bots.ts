// SPDX-License-Identifier: AGPL-3.0-only
//
// A bot in a room (BOTS §5): how long it waits, what it does, and where its word data comes from.
// Whether it is a bot's turn is watched in `handle.ts`, with the room's other clocks.

import { botGuess, botHint, LEVELS, loadBotData, seenByGuesser } from '@hintuition/shared';
import type { BotData, BotManifest, Game, Level, PlayerAction, Rng } from '@hintuition/shared';

/** The shortest and the longest wait before a move, in ms, so that people can follow (HN-BOT-5). */
const HINT_WAIT = [2000, 4000] as const;
/** The first card after a hint takes longer: people read the hint first. */
const FIRST_CARD_WAIT = [3000, 4000] as const;
const NEXT_CARD_WAIT = [1000, 2000] as const;

/** How long the bot whose turn it is waits before it moves. */
export function botWait(game: Game, rng: Rng): number {
  const guessing = game.log.at(-1)?.reveals.length ? NEXT_CARD_WAIT : FIRST_CARD_WAIT;
  const [from, to] = game.phase === 'hint' ? HINT_WAIT : guessing;
  return Math.round(from + rng() * (to - from));
}

/**
 * What the bot whose turn it is does. A Guesser is given only what a Guesser's screen shows. A
 * Hinter with no word left to say passes, though the real data never leaves it without one.
 */
export function botAction(game: Game, level: Level, data: BotData): PlayerAction {
  const { hinter, guesser } = LEVELS[level];
  if (game.phase === 'hint') {
    const hint = botHint(game, data, hinter);
    return hint ? { t: 'hint', ...hint } : { t: 'pass' };
  }
  // There is always a guess in the guess phase: the turn has a hint, and the board a hidden card.
  return botGuess(seenByGuesser(game), data, guesser)!;
}

/**
 * Reads a language's word data from the Worker's own files (design §11). The host in the address
 * is only a form: nothing leaves the Worker. It throws when a file is missing or broken.
 */
export async function readBotData(assets: Fetcher, lang: string): Promise<BotData> {
  const file = async (name: string): Promise<Response> => {
    const response = await assets.fetch(`https://assets.local/bot/${lang}/${name}`);
    if (!response.ok) throw new Error(`Bot data (${lang}): ${name} answers ${response.status}`);
    return response;
  };
  const [manifest, vocab, vectors, neighbours] = await Promise.all([
    file('manifest.json').then((response) => response.json<BotManifest>()),
    file('vocab.txt').then((response) => response.text()),
    file('vectors.i8').then((response) => response.arrayBuffer()),
    file('neighbours.bin').then((response) => response.arrayBuffer()),
  ]);
  return loadBotData({ manifest, vocab, vectors, neighbours });
}
