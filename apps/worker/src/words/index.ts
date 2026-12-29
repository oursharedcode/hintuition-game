// SPDX-License-Identifier: AGPL-3.0-only
//
// The word lists, one file per word language (HN-I18N-2). To add one: its file here, its line in
// `WORD_LISTS`, and its code in `WORD_LANGS` (packages/shared). `words.test.ts` holds each list to
// the rules for card words (BOTS §2.2).

import type { WORD_LANGS, WordList } from '@hintuition/shared';
import { LIST_AR } from './ar.ts';
import { LIST_BN } from './bn.ts';
import { LIST_DE } from './de.ts';
import { WORDS_EN } from './en.ts';
import { LIST_ES } from './es.ts';
import { LIST_FA } from './fa.ts';
import { LIST_FR } from './fr.ts';
import { LIST_HE } from './he.ts';
import { LIST_HI } from './hi.ts';
import { LIST_ID } from './id.ts';
import { LIST_IT } from './it.ts';
import { LIST_JA } from './ja.ts';
import { LIST_KO } from './ko.ts';
import { LIST_PT } from './pt.ts';
import { LIST_RU } from './ru.ts';
import { LIST_SW } from './sw.ts';
import { LIST_TA } from './ta.ts';
import { LIST_TE } from './te.ts';
import { THEMES_EN } from './themes.ts';
import { LIST_UK } from './uk.ts';
import { LIST_YO } from './yo.ts';
import { LIST_YUE } from './yue.ts';
import { LIST_ZH } from './zh.ts';

export const WORD_LISTS: Record<(typeof WORD_LANGS)[number], WordList> = {
  en: { words: WORDS_EN, themes: THEMES_EN },
  fr: LIST_FR,
  de: LIST_DE,
  ru: LIST_RU,
  id: LIST_ID,
  it: LIST_IT,
  zh: LIST_ZH,
  yue: LIST_YUE,
  ja: LIST_JA,
  ko: LIST_KO,
  pt: LIST_PT,
  es: LIST_ES,
  uk: LIST_UK,
  he: LIST_HE,
  fa: LIST_FA,
  ta: LIST_TA,
  hi: LIST_HI,
  te: LIST_TE,
  bn: LIST_BN,
  ar: LIST_AR,
  sw: LIST_SW,
  yo: LIST_YO,
};

/** The whole list of a room's word language; English for a code without one. */
export const wordList = (lang: string): WordList =>
  WORD_LISTS[lang as keyof typeof WORD_LISTS] ?? WORD_LISTS.en;
