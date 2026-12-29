// SPDX-License-Identifier: AGPL-3.0-only
//
// Word forms, for the bot Hinter alone (BOTS §3, HN-BOT-6): it says no form of a hidden card, nor
// of a part of one. Not "dancing" for DANCE, "sang" for SINGER or "brows" for EYEBROW.
//
// The patterns may go too far, as from "corner" to "corn". That costs a hint that nobody misses,
// where a form that slips through looks like cheating. The Guesser must not guess like this, so it
// has rules of its own (`findWord`).

import { minContained, normalizeWord } from '../rules/hint.ts';
import { formsOf, type BotData } from './data.ts';

/**
 * What tells a form from its plain word, and what the plain word has there instead. The plurals
 * are in `formsOf`. Forms that no ending explains are here for the words on the cards only (found
 * with WordNet, T-6.4), so a new card may need a line. The other languages get their patterns with
 * their data (T-7.3).
 */
const FORMS: Record<string, readonly (readonly [RegExp, string])[]> = {
  en: [
    [/(?:ing|ed|en|er|y|ful|ress)$/, ''],
    [/(?:ing|ed|en|er|y|al|ic|ist)$/, 'e'],
    [/(.)\1(?:ing|ed|en|er|y)$/, '$1'],
    [/ie[dr]$/, 'y'],
    [/v(?:ing|ed)$/, 'f'],
    [/(?:ly|ery)$/, ''],
    [/ist$/, 'o'],
    [/cy$/, 'te'],
    [/ular$/, 'le'],

    [/mice$/, 'mouse'],
    [/geese$/, 'goose'],
    [/teeth$/, 'tooth'],
    [/dice$/, 'die'],
    [/s[au]ng$/, 'sing'],
    [/drove$/, 'drive'],
    [/dr(?:ew|awn)$/, 'draw'],
    [/fl(?:ew|own)$/, 'fly'],
    [/fell$/, 'fall'],
    [/rose$/, 'rise'],
    [/lit$/, 'light'],
    [/flor(?:a|al|ist)$/, 'flower'],
    [/galactic$/, 'galaxy'],
    [/gigantic$/, 'giant'],
    [/dental$/, 'dentist'],
    [/surgical$/, 'surgeon'],
    [/propulsion$/, 'propeller'],

    // The same word in another spelling.
    [/yoghurt$/, 'yogurt'],
    [/mommy$/, 'mummy'],
  ],
};

/**
 * A word as the game compares words, and the plain words it may be a form of: "cyclists" gives
 * "cyclist" and "cycle" too. Only words that the bots know count, or "cherry" would give "cher".
 */
export function stemsOf(data: BotData, word: string): string[] {
  const patterns = FORMS[data.lang] ?? [];
  const stems = new Set([normalizeWord(word)]);
  // A word added on the way has its turn too.
  for (const stem of stems) {
    const plain = patterns.map(([form, instead]) => stem.replace(form, instead));
    for (const other of [...formsOf(data.lang, stem), ...plain]) {
      if (data.ids.has(other)) stems.add(other);
    }
  }
  return [...stems];
}

/**
 * A check for one board: is a word a form of one of these cards, or of what a card starts or ends
 * with? The middle of a card says nothing: "earrings" is a fair hint for PEARL.
 */
export function formOfCard(data: BotData, cards: readonly string[]): (word: string) => boolean {
  const plain = cards.map(normalizeWord);
  const cardStems = new Set(cards.flatMap((card) => stemsOf(data, card)));
  const shortest = minContained(data.lang);
  const onCard = (stem: string): boolean =>
    cardStems.has(stem) ||
    (stem.length >= shortest && plain.some((card) => card.startsWith(stem) || card.endsWith(stem)));
  return (word) => stemsOf(data, word).some(onCard);
}
