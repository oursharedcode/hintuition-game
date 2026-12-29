// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { langTag, matchLanguage, UI_LANGS, wordLangFor, wordLangName } from './languages.ts';
import { WORD_LANGS } from './rules/types.ts';

const ALL = UI_LANGS.map((l) => l.code);
const LISTS = [...new Set(UI_LANGS.map((l) => l.words))];

describe('the language list (D-27)', () => {
  it('has 23 interface languages and 22 word lists, each named once', () => {
    expect(new Set(ALL).size).toBe(23);
    expect(ALL).toHaveLength(23);
    expect(LISTS).toHaveLength(22);
    expect(new Set(UI_LANGS.map((l) => l.name)).size).toBe(23);
    expect(new Set(LISTS.map(wordLangName)).size).toBe(22);
  });

  it('knows every word list the game has', () => {
    for (const lang of WORD_LANGS) expect(LISTS).toContain(lang);
  });

  it('gives every language a tag the browser understands', () => {
    for (const code of [...ALL, ...LISTS]) {
      expect(Intl.getCanonicalLocales(langTag(code)), code).toHaveLength(1);
      expect(Intl.PluralRules.supportedLocalesOf(langTag(code)), code).toHaveLength(1);
    }
  });
});

describe('matchLanguage', () => {
  it.each([
    ['en-GB', 'en'],
    ['RU', 'ru'],
    ['pt-BR', 'pt-br'],
    ['pt-PT', 'pt-br'],
    ['pt', 'pt-br'],
    ['es', 'es-es'],
    ['es-ES', 'es-es'],
    ['es-MX', 'es-419'],
    ['es-419', 'es-419'],
    ['zh-CN', 'zh'],
    ['zh-Hant-TW', 'zh'],
    ['zh-HK', 'yue'],
    ['zh-Hant-MO', 'yue'],
    ['yue-Hant-HK', 'yue'],
    ['iw-IL', 'he'],
    ['in-ID', 'id'],
    ['fa-IR', 'fa'],
  ])('reads %s as %s', (tag, code) => {
    expect(matchLanguage(tag, ALL)).toBe(code);
  });

  it('takes the nearest language there is, or none', () => {
    expect(matchLanguage('es-MX', ['en', 'es-es'])).toBe('es-es');
    expect(matchLanguage('zh-HK', ['en', 'zh'])).toBe('zh');
    expect(matchLanguage('pl-PL', ALL)).toBeNull();
    expect(matchLanguage('de-DE', ['en', 'ru'])).toBeNull();
    expect(matchLanguage('', ALL)).toBeNull();
  });
});

describe('wordLangFor', () => {
  it('follows the host’s interface language when it has a word list', () => {
    expect(wordLangFor('ru')).toBe('ru');
    expect(wordLangFor('ru-RU')).toBe('ru');
    expect(wordLangFor('en')).toBe('en');
    expect(wordLangFor('es-419', LISTS)).toBe('es');
    expect(wordLangFor('es-es', LISTS)).toBe('es');
    expect(wordLangFor('pt-br', LISTS)).toBe('pt');
    expect(wordLangFor('yue', LISTS)).toBe('yue');
  });

  it('falls back to English', () => {
    expect(wordLangFor('pt-br', ['en', 'ru'])).toBe('en');
    expect(wordLangFor('pl', LISTS)).toBe('en');
  });
});
