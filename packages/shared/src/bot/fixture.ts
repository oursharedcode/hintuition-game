// SPDX-License-Identifier: AGPL-3.0-only
//
// Small made-up word data for the tests of the bots (design §13). A test writes down a few words
// and how close they are, and gets the files that tools/bot-data/build.py would make of them
// (BOTS §2.4).

import { SIM_UNIT, loadBotData, type BotData, type BotFiles } from './data.ts';

export interface World {
  lang?: string;
  /** Every word, the most common first. */
  words: readonly string[];
  /** A vector for each word, of any length: it is brought to length 1. */
  vectors: readonly (readonly number[])[];
  /** The words that are cards. */
  cards: readonly string[];
  /** Words a bot understands and never says. */
  unsaid?: readonly string[];
  /** How many close words each card lists. Left out: every word a bot may say. */
  listed?: number;
}

const clamp = (value: number): number => Math.max(-SIM_UNIT, Math.min(SIM_UNIT, Math.round(value)));

/** The files of a made-up language. */
export function botFiles(world: World): BotFiles {
  const { words, cards } = world;
  const dimension = world.vectors[0]!.length;
  const vectors = new Int8Array(words.length * dimension);
  world.vectors.forEach((vector, id) => {
    const length = Math.hypot(...vector);
    vector.forEach((x, i) => (vectors[id * dimension + i] = clamp((SIM_UNIT * x) / length)));
  });
  const dot = (a: number, b: number): number => {
    let sum = 0;
    for (let i = 0; i < dimension; i++) {
      sum += vectors[a * dimension + i]! * vectors[b * dimension + i]!;
    }
    return sum;
  };

  const said = words.map((_, id) => id).filter((id) => !world.unsaid?.includes(words[id]!));
  const listed = world.listed ?? said.length;
  const cardIds = cards.map((card) => words.indexOf(card)).sort((a, b) => a - b);
  const table = new ArrayBuffer(cards.length * (2 + 3 * listed));
  new Uint16Array(table, 0, cards.length).set(cardIds);
  const closeIds = new Uint16Array(table, 2 * cards.length, cards.length * listed);
  const closeSims = new Int8Array(table, 2 * cards.length + 2 * cards.length * listed);
  cardIds.forEach((card, row) => {
    const close = said
      .map((id) => ({ id, dot: dot(card, id) }))
      .sort((a, b) => b.dot - a.dot || a.id - b.id)
      .slice(0, listed);
    close.forEach(({ id, dot }, i) => {
      closeIds[row * listed + i] = id;
      closeSims[row * listed + i] = clamp(dot / SIM_UNIT);
    });
  });

  return {
    manifest: {
      language: world.lang ?? 'en',
      words: words.length,
      cards: cards.length,
      dimension,
      neighbours: listed,
    },
    vocab: `${words.join('\n')}\n`,
    vectors: vectors.buffer,
    neighbours: table,
  };
}

/**
 * Words by how close they are to other words: `{ sea: { ocean: 0.8, boat: 0.6 }, ocean: {} }`.
 * A word with nothing after it is close to no other, and so are two words that name no word in
 * common. The numbers come out as written when the word they name has nothing after it.
 */
export function wordsNear(
  near: Record<string, Record<string, number>>,
): Pick<World, 'words' | 'vectors'> {
  const words = Object.keys(near);
  const vectors = words.map((word) => {
    const unknown = Object.keys(near[word]!).filter((other) => !words.includes(other));
    if (unknown.length > 0) throw new Error(`${word} is close to no word "${unknown[0]}"`);
    const vector = words.map((other) => near[word]![other] ?? 0);
    // What is left of length 1 is the word's own.
    vector[words.indexOf(word)] = Math.sqrt(Math.max(0, 1 - vector.reduce((a, x) => a + x * x, 0)));
    return vector;
  });
  return { words, vectors };
}

/** The data of a made-up language. */
export const botData = (world: World): BotData => loadBotData(botFiles(world));
