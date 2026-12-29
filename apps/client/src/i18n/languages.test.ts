// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { UI_LANGS, WORD_LANGS } from '@hintuition/shared';
import { validName } from '../net/name.ts';
import en from './en.json';
import {
  browserLanguage,
  guestLanguage,
  LANGUAGES,
  loadLanguageChoice,
  saveLanguageChoice,
  startLanguage,
  WORD_LANGUAGES,
} from './languages.ts';

/** Every locale file but English, by its code: a new file is tested without a line here. */
const LOCALES = Object.fromEntries(
  Object.entries(
    import.meta.glob<object>(['./*.json', '!./en.json'], { import: 'default', eager: true }),
  ).map(([path, texts]) => [path.slice(2, -'.json'.length), texts]),
);
const PLURAL = /_(zero|one|two|few|many|other)$/;

/** Every text of a locale file by its dotted key. */
function texts(node: object, prefix = '', out = new Map<string, string>()): Map<string, string> {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') out.set(prefix + key, value);
    else texts(value as object, `${prefix}${key}.`, out);
  }
  return out;
}

/** `guessesLeft_few` and `guessesLeft` are one text, in whatever forms a language counts. */
const family = (key: string) => key.replace(PLURAL, '');
const placeholders = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

describe('interface languages', () => {
  it('are English, which is built in, and each language with a text file', () => {
    const planned = UI_LANGS.map((l) => l.code);
    for (const code of Object.keys(LOCALES)) expect(planned).toContain(code);
    expect(LANGUAGES.map((l) => l.code)).toEqual(
      planned.filter((code) => code === 'en' || code in LOCALES),
    );
    expect(LANGUAGES.filter((l) => !l.url).map((l) => l.code)).toEqual(['en']);
  });

  it('each have their own five How to play pictures (T-7.4)', () => {
    const pictures = Object.keys(import.meta.glob('/public/howto/**/*.webp'));
    const shots = ['board', 'end', 'guesser', 'hinter', 'lobby'];
    const wanted = LANGUAGES.flatMap(({ code }) =>
      shots.map((shot) => `/public/howto/${code === 'en' ? '' : `${code}/`}${shot}.webp`),
    );
    expect(pictures.sort()).toEqual(wanted.sort());
  });

  it('follows the browser: the first of its languages this build has', () => {
    const has = ['en', 'ru'];
    expect(browserLanguage(['ru-RU', 'en-US'], has)).toBe('ru');
    expect(browserLanguage(['de-DE', 'RU'], has)).toBe('ru');
    expect(browserLanguage(['de-DE', 'en-GB'], has)).toBe('en');
    expect(browserLanguage(['de-DE'], has)).toBeNull();
    expect(browserLanguage(['ru-RU'])).toBe('ru');
  });

  it('opens in the join link’s language, then the one picked here, then the browser’s (D-19)', () => {
    expect(startLanguage('ru', 'en', ['en-US'])).toBe('ru');
    expect(startLanguage('pl', 'ru', ['en-US'])).toBe('ru');
    expect(startLanguage('', null, ['ru-RU'])).toBe('ru');
    expect(startLanguage('', 'xx', ['pl-PL'])).toBe('en');
  });

  it('follows the room’s words for a guest, and keeps a language that fits them (D-19)', () => {
    expect(guestLanguage('ru', 'en', ['en-US'])).toBe('ru');
    expect(guestLanguage('en', 'ru', ['ru-RU'])).toBe('en');
    expect(guestLanguage('pt', 'en', ['en-US'])).toBe('pt-br');
    expect(guestLanguage('es', 'es-es', ['es-MX'])).toBe('es-es');
    expect(guestLanguage('es', 'es-419', ['es-ES'])).toBe('es-419');
    expect(guestLanguage('es', 'en', ['en-AU', 'es-ES'])).toBe('es-es');
    expect(guestLanguage('es', 'en', ['en-AU'])).toBe('es-419');
    expect(guestLanguage('xx', 'en', ['en-US'])).toBeNull();
    for (const words of WORD_LANGS) expect(guestLanguage(words, '', []), words).not.toBeNull();
  });

  it('remembers the picked language, and copes with blocked storage', () => {
    const kept = new Map<string, string>();
    const store = {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, v),
      removeItem: (k: string) => void kept.delete(k),
    };
    saveLanguageChoice('ru', store);
    expect(loadLanguageChoice(store)).toBe('ru');
    const blocked = {
      ...store,
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(() => saveLanguageChoice('ru', blocked)).not.toThrow();
    expect(loadLanguageChoice(blocked)).toBeNull();
    expect(loadLanguageChoice(null)).toBeNull();
  });

  it('offers every word list the server has, each named in itself', () => {
    expect(WORD_LANGUAGES.map((l) => l.code)).toEqual([...WORD_LANGS]);
  });
});

/** Texts whose number changes the words around it, in a language that has plural forms. */
const COUNTED = ['game.guessesLeft', 'game.leftLabel.blue', 'game.leftLabel.orange'];

it('calls a person who practises without a name something the room accepts, in every language', () => {
  for (const [code, locale] of Object.entries({ ...LOCALES, en })) {
    const player = texts(locale).get('home.player') ?? '';
    expect(validName(player), code).toBe(player);
  }
});

it('English gives each counted text its forms too', () => {
  for (const key of COUNTED) {
    expect(texts(en).has(`${key}_one`), key).toBe(true);
    expect(texts(en).has(`${key}_other`), key).toBe(true);
  }
});

describe.each(Object.entries(LOCALES))('the %s interface text', (code, locale) => {
  const source = texts(en);
  const target = texts(locale);

  it('has every English text, and no others', () => {
    const families = (keys: Iterable<string>) => [...new Set([...keys].map(family))].sort();
    expect(families(target.keys())).toEqual(families(source.keys()));
  });

  it('keeps the placeholders of each English text', () => {
    for (const [key, text] of target) {
      const english =
        source.get(key) ?? source.get(`${family(key)}_other`) ?? source.get(family(key));
      expect(placeholders(text), key).toEqual(placeholders(english!));
    }
  });

  it('gives each counted text every plural form the language has', () => {
    const forms = new Intl.PluralRules(code).resolvedOptions().pluralCategories.slice().sort();
    const counted = new Map<string, string[]>();
    for (const key of target.keys()) {
      const form = PLURAL.exec(key)?.[1];
      if (form) counted.set(family(key), [...(counted.get(family(key)) ?? []), form]);
    }
    if (forms.length > 1) expect([...counted.keys()]).toEqual(expect.arrayContaining(COUNTED));
    for (const [key, found] of counted) expect(found.sort(), key).toEqual(forms);
  });

  it('leaves no text empty or as the English sentence', () => {
    for (const [key, text] of target) {
      expect(text.trim(), key).not.toBe('');
      // A short text can be the same word in two languages; a sentence cannot.
      const english = source.get(key);
      if (english && english.split(' ').length > 4) expect(text, key).not.toBe(english);
    }
  });
});
