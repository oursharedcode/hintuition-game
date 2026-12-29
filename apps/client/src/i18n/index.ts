// SPDX-License-Identifier: AGPL-3.0-only
//
// i18next. English is built in and is the fallback for a missing key; each other locale is a
// JSON file beside `en.json` (design §9), built as a plain file and fetched by `setLanguage`
// before it is shown, so the first load's JS does not grow with every language (HN-NFR-1).

import { langTag } from '@hintuition/shared';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { isolate, listSeparator } from './bidi.ts';
import en from './en.json';
import { LANGUAGES } from './languages.ts';

export const resources = { en: { translation: en } } as const;

void i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources,
  // Codes stay as we write them. Without this, i18next looks for `pt-br` as `pt-BR`, finds no
  // text and shows English.
  lowerCaseLng: true,
  // Inline resources: init at once, so the first render already has its text.
  initAsync: false,
  // React escapes text already; what a value may need here is its own direction.
  interpolation: { escape: (value) => isolate(value, i18n.dir(i18n.language)) },
  returnNull: false,
});

// The page's language, for screen readers, line breaking and the system fonts' choices, its
// direction, which mirrors the layout (HN-I18N-3), and the browser tab's title: the game has a name
// of its own in Russian (D-31).
i18n.on('languageChanged', (code) => {
  document.documentElement.lang = langTag(code);
  document.documentElement.dir = i18n.dir(code);
  document.title = i18n.t('app.name');
});

/** The language asked for last: a slow file of an earlier one must not replace it. */
let wanted = 'en';

/**
 * Shows the interface in `code`, fetching its text first when it is not loaded yet. A locale
 * that cannot be fetched throws, and the interface stays as it was.
 */
export async function setLanguage(code: string): Promise<void> {
  wanted = code;
  const url = LANGUAGES.find((l) => l.code === code)?.url;
  if (url && !i18n.hasResourceBundle(code, 'translation')) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Locale ${code}: HTTP ${response.status}`);
    i18n.addResourceBundle(code, 'translation', await response.json());
  }
  if (wanted === code) await i18n.changeLanguage(code);
}

/** Names or words as a list in the interface's language, in the order given. */
export const listOf = (items: readonly string[]): string =>
  items.map((item) => isolate(item, i18n.dir(i18n.language))).join(listSeparator(i18n.language));

export default i18n;
