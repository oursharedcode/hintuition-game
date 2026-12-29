// SPDX-License-Identifier: AGPL-3.0-only
//
// Interface and word languages, each named in itself (design §9). English is built in; every other
// interface language is a JSON file of its own, fetched before the first text in it is shown.

import { matchLanguage, UI_LANGS, WORD_LANGS, wordLangName } from '@hintuition/shared';
import { browserStore, type KeyValueStore } from '../net/session.ts';

export interface UiLanguage {
  code: string;
  name: string;
  /** Where the built locale file is; English has none, because it is built in. */
  url?: string;
}

/** Each locale file's address. A new file beside this one is a new interface language. */
const FILES = import.meta.glob<string>(['./*.json', '!./en.json'], {
  query: '?url',
  import: 'default',
  eager: true,
});

/** The interface languages this build has the text of, in the order of `UI_LANGS`. */
export const LANGUAGES: readonly UiLanguage[] = UI_LANGS.flatMap(({ code, name }) => {
  if (code === 'en') return { code, name };
  const url = FILES[`./${code}.json`];
  return url ? { code, name, url } : [];
});

const CODES = LANGUAGES.map((l) => l.code);

/** Whether `code` is an interface language this build has. */
export const isUiLanguage = (code: string): boolean => CODES.includes(code);

/** The first of the browser's languages this build has ("ru-RU" counts as "ru"), or null. */
export function browserLanguage(
  preferred: readonly string[],
  available: readonly string[] = CODES,
): string | null {
  for (const tag of preferred) {
    const match = matchLanguage(tag, available);
    if (match) return match;
  }
  return null;
}

/**
 * The language to open in: a join link's (D-19), then the one picked on this device, then the
 * browser's (HN-I18N-1), then English.
 */
export function startLanguage(
  linked: string,
  saved: string | null,
  preferred: readonly string[],
): string {
  if (isUiLanguage(linked)) return linked;
  if (saved && isUiLanguage(saved)) return saved;
  return browserLanguage(preferred) ?? 'en';
}

/**
 * The interface language of a guest in a room with these words (D-19): the one they have, when it
 * fits the words; otherwise the one that does, and of the two Spanish ones the browser's. Null
 * when this build has none.
 */
export function guestLanguage(
  words: string,
  current: string,
  preferred: readonly string[],
): string | null {
  const fits = UI_LANGS.filter((l) => l.words === words && isUiLanguage(l.code)).map((l) => l.code);
  if (fits.includes(current)) return current;
  return browserLanguage(preferred, fits) ?? fits[0] ?? null;
}

const KEY = 'hintuition.lang';

export function loadLanguageChoice(store: KeyValueStore | null = browserStore()): string | null {
  try {
    return store?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveLanguageChoice(
  code: string,
  store: KeyValueStore | null = browserStore(),
): void {
  try {
    store?.setItem(KEY, code);
  } catch {
    // Blocked or full storage: the browser's language is used next time.
  }
}

/** The word lists that count as checked by a native speaker (D-14). */
const REVIEWED: readonly string[] = ['en', 'es', 'de', 'fr', 'ru'];

/**
 * The room's word languages (HN-I18N-2). A list no native speaker has checked yet is marked beta
 * in the picker (D-14, HN-I18N-6).
 */
export const WORD_LANGUAGES = WORD_LANGS.map((code) => ({
  code,
  name: wordLangName(code),
  reviewed: REVIEWED.includes(code),
}));
