// SPDX-License-Identifier: AGPL-3.0-only
//
// One language's word data for the bots (BOTS §2.4), read once and then only looked up. It is the
// "similarity source" the Hinter and the Guesser share (BOTS §1): the room reads the files from
// its assets and the simulator from the disk, and both hand them over here.

import { normalizeWord } from '../rules/hint.ts';

/** A similarity of 1 as the files store it: a whole number from -127 to 127. */
export const SIM_UNIT = 127;

/** What the bots need of `manifest.json`. */
export interface BotManifest {
  language: string;
  words: number;
  cards: number;
  dimension: number;
  neighbours: number;
}

/** The files of `apps/worker/assets/bot/<lang>/` that a bot reads. `unsaid.txt` is not one. */
export interface BotFiles {
  manifest: BotManifest;
  /** `vocab.txt`: one word a line, the most common first. */
  vocab: string;
  /** `vectors.i8`: `dimension` numbers for each word. */
  vectors: ArrayBuffer;
  /** `neighbours.bin`: the closest words a bot may say, for each card. */
  neighbours: ArrayBuffer;
}

export interface BotData {
  lang: string;
  /** Every word a bot understands. A word's place is its id, and a common word has a small one. */
  words: readonly string[];
  /** A word's id. A word with capitals is here in small letters too, unless that is another word. */
  ids: ReadonlyMap<string, number>;
  dimension: number;
  vectors: Int8Array;
  /** A card's row in `closeIds` and `closeSims`. */
  rows: ReadonlyMap<string, number>;
  /** How many close words a card has. */
  listed: number;
  /** For each card, the ids of its close words: itself, then the closest first. */
  closeIds: Uint16Array;
  /** Their similarities to the card, in `SIM_UNIT`s. The last one is the card's floor. */
  closeSims: Int8Array;
}

/**
 * Reads the files. The numbers are little-endian, as on every machine this runs on, so nothing is
 * copied. It throws when a file's size is not what the manifest says: a broken deploy must not
 * play.
 */
export function loadBotData(files: BotFiles): BotData {
  const { language, cards, dimension, neighbours: listed } = files.manifest;
  const words = files.vocab.trimEnd().split(/\r?\n/);
  const sizes: [string, number, number][] = [
    ['vocab.txt', words.length, files.manifest.words],
    ['vectors.i8', files.vectors.byteLength, words.length * dimension],
    ['neighbours.bin', files.neighbours.byteLength, cards * (2 + 3 * listed)],
  ];
  for (const [name, size, expected] of sizes) {
    if (size !== expected) {
      throw new Error(`Bot data (${language}): ${name} has ${size}, not ${expected}`);
    }
  }

  const ids = new Map<string, number>();
  words.forEach((word, id) => ids.set(word, id));
  words.forEach((word, id) => {
    const small = word.toLowerCase();
    if (!ids.has(small)) ids.set(small, id);
  });

  const cardIds = new Uint16Array(files.neighbours, 0, cards);
  const rows = new Map<string, number>();
  cardIds.forEach((id, row) => rows.set(words[id]!, row));

  return {
    lang: language,
    words,
    ids,
    dimension,
    vectors: new Int8Array(files.vectors),
    rows,
    listed,
    closeIds: new Uint16Array(files.neighbours, 2 * cards, cards * listed),
    closeSims: new Int8Array(files.neighbours, 2 * cards + 2 * cards * listed),
  };
}

/** How close two words are, from their vectors: about 1 for the same word, about 0 for strangers. */
export function similarity(data: BotData, a: number, b: number): number {
  const { vectors, dimension } = data;
  let sum = 0;
  for (let i = 0; i < dimension; i++)
    sum += vectors[a * dimension + i]! * vectors[b * dimension + i]!;
  return sum / (SIM_UNIT * SIM_UNIT);
}

/**
 * Plural endings, each with what stands in its place, tried in this order: "pies" must become
 * "pie", not "pi". Russian needs none: its data holds the common forms of a word, each as a word
 * that the bots understand (T-7.3). The other languages get theirs with their data.
 */
const ENDINGS: Record<string, readonly (readonly [string, string])[]> = {
  en: [
    ['s', ''],
    ['ies', 'y'],
    ['es', ''],
    ['ves', 'f'],
    ['ves', 'fe'],
  ],
};

/**
 * A word as the game compares words (HN-PLAY-5), and then what it would be without a plural
 * ending. The Hinter looks further, in `stemsOf`.
 */
export function formsOf(lang: string, word: string): string[] {
  const plain = normalizeWord(word);
  const forms = [plain];
  for (const [ending, instead] of ENDINGS[lang] ?? []) {
    if (plain.endsWith(ending)) forms.push(plain.slice(0, -ending.length) + instead);
  }
  return forms;
}

/**
 * A letter that people type in two ways, where the word data may have one of them: Russian ё is
 * mostly typed as е. `normalizeWord` would not do here: it takes й for и as well, and the data
 * keeps that letter.
 */
const SPELLINGS: Record<string, readonly [RegExp, string]> = { ru: [/ё/gu, 'е'] };

/**
 * The id of a word as a person typed it, or undefined when the bots do not know it (BOTS §4,
 * HN-BOT-7). Only another way to write the same word is accepted: capitals, accents, hyphens and
 * apostrophes, then a plural. There is no wider search: "interstellar" is not "international".
 */
export function findWord(data: BotData, typed: string): number | undefined {
  const word = typed.normalize('NFKC').trim();
  const small = word.toLowerCase();
  const spelling = SPELLINGS[data.lang];
  const other = spelling ? [small.replace(...spelling)] : [];
  for (const form of [word, small, ...other, ...formsOf(data.lang, word)]) {
    const id = data.ids.get(form);
    if (id !== undefined) return id;
  }
  return undefined;
}
