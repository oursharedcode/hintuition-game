// SPDX-License-Identifier: AGPL-3.0-only
//
// Every language of the game (D-27), once, for the client and the Worker. An interface language
// is shown once the client has its text file, and a word language once the Worker has its list
// (`WORD_LANGS`), so this list can be ahead of both.

import { WORD_LANGS, type WordLang } from './rules/types.ts';

export interface UiLang {
  code: string;
  /** Its name in itself. No flags: they would break the three colours (D-2, D-27). */
  name: string;
  /** Its word list: the two Spanish ones share a list. */
  words: string;
}

/** The interface languages, in the picker's order. */
export const UI_LANGS: readonly UiLang[] = [
  { code: 'en', name: 'English', words: 'en' },
  { code: 'fr', name: 'Français', words: 'fr' },
  { code: 'de', name: 'Deutsch', words: 'de' },
  { code: 'ru', name: 'Русский', words: 'ru' },
  { code: 'id', name: 'Bahasa Indonesia', words: 'id' },
  { code: 'it', name: 'Italiano', words: 'it' },
  { code: 'zh', name: '中文（简体）', words: 'zh' },
  { code: 'yue', name: '粵語（香港）', words: 'yue' },
  { code: 'ja', name: '日本語', words: 'ja' },
  { code: 'ko', name: '한국어', words: 'ko' },
  { code: 'pt-br', name: 'Português (Brasil)', words: 'pt' },
  { code: 'es-419', name: 'Español (Latinoamérica)', words: 'es' },
  { code: 'es-es', name: 'Español (España)', words: 'es' },
  { code: 'uk', name: 'Українська', words: 'uk' },
  { code: 'he', name: 'עברית', words: 'he' },
  { code: 'fa', name: 'فارسی', words: 'fa' },
  { code: 'ta', name: 'தமிழ்', words: 'ta' },
  { code: 'hi', name: 'हिन्दी', words: 'hi' },
  { code: 'te', name: 'తెలుగు', words: 'te' },
  { code: 'bn', name: 'বাংলা', words: 'bn' },
  { code: 'ar', name: 'العربية', words: 'ar' },
  { code: 'sw', name: 'Kiswahili', words: 'sw' },
  { code: 'yo', name: 'Yorùbá', words: 'yo' },
];

/** The word lists whose name is not simply the name of the one interface language they serve. */
const WORD_LANG_NAMES: Record<string, string> = { es: 'Español', pt: 'Português' };

export const wordLangName = (lang: WordLang): string =>
  WORD_LANG_NAMES[lang] ?? UI_LANGS.find((l) => l.words === lang)?.name ?? lang;

/** Codes whose web tag says more: which Chinese letter shapes to draw, and which Portuguese. */
const TAGS: Record<string, string> = {
  zh: 'zh-Hans',
  yue: 'zh-Hant-HK',
  pt: 'pt-BR',
  'pt-br': 'pt-BR',
  'es-es': 'es-ES',
};

/** The `lang` attribute for text in an interface or word language. */
export const langTag = (code: string): string => TAGS[code] ?? code;

/** Codes some older phones still report. */
const OLD_CODES: Record<string, string> = { iw: 'he', in: 'id' };

/**
 * The language of `available` that fits a browser's tag (`pt-PT`, `es-MX`, `zh-Hant-HK`) best, or
 * null. An exact match wins; Spanish is Spain's only for `es` and `es-ES`; there is one Portuguese;
 * a Hong Kong or Macau phone reads Cantonese, and every other Chinese one Mandarin.
 */
export function matchLanguage(tag: string, available: readonly string[]): string | null {
  const lower = tag.toLowerCase();
  const main = OLD_CODES[lower.split('-')[0]!] ?? lower.split('-')[0]!;
  const near: Record<string, string[]> = {
    es: lower === 'es' ? ['es-es', 'es-419'] : ['es-419', 'es-es'],
    pt: ['pt-br'],
    zh: /-(hk|mo)\b/.test(lower) ? ['yue', 'zh'] : ['zh'],
    yue: ['yue', 'zh'],
  };
  return [lower, ...(near[main] ?? []), main].find((code) => available.includes(code)) ?? null;
}

/**
 * A new room's word language: the list of the host's interface language when the game has it,
 * otherwise English. The host can change it in the lobby (HN-I18N-2).
 */
export function wordLangFor(uiLang: string, available: readonly string[] = WORD_LANGS): WordLang {
  const code = matchLanguage(
    uiLang,
    UI_LANGS.map((l) => l.code),
  );
  const words = UI_LANGS.find((l) => l.code === code)?.words;
  return words && available.includes(words) ? words : 'en';
}
