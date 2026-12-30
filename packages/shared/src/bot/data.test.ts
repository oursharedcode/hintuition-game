// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { findWord, formsOf, loadBotData, similarity, SIM_UNIT, type BotData } from './data.ts';
import { botData, botFiles, wordsNear, type World } from './fixture.ts';

const SEA: World = {
  ...wordsNear({
    sea: { ocean: 0.8, boat: 0.6 },
    ship: { boat: 0.9 },
    html: { ocean: 0.7 },
    ocean: {},
    boat: {},
  }),
  cards: ['boat', 'ocean'],
  unsaid: ['html'],
  listed: 3,
};

describe('loadBotData', () => {
  const data = loadBotData(botFiles(SEA));
  const closeTo = (card: string) => {
    const from = data.rows.get(card)! * data.listed;
    return [...data.closeIds.subarray(from, from + data.listed)].map(
      (id, i) => `${data.words[id]} ${data.closeSims[from + i]}`,
    );
  };

  it('gives every word its place, the most common first', () => {
    expect(data.lang).toBe('en');
    expect(data.words).toEqual(['sea', 'ship', 'html', 'ocean', 'boat']);
    expect(data.ids.get('sea')).toBe(0);
    expect(data.ids.get('boat')).toBe(4);
    expect(data.ids.get('lake')).toBeUndefined();
  });

  it('gives each card its close words, itself and then the closest first', () => {
    expect([...data.rows.keys()]).toEqual(['ocean', 'boat']);
    expect(closeTo('ocean')).toEqual(['ocean 127', 'sea 102', 'ship 0']);
    expect(closeTo('boat')).toEqual(['boat 127', 'ship 114', 'sea 76']);
  });

  it('lists no word that a bot never says', () => {
    expect(closeTo('ocean').join()).not.toContain('html');
  });

  it('knows how close two words are from their vectors', () => {
    const [sea, html, ocean, boat] = ['sea', 'html', 'ocean', 'boat'].map((w) => data.ids.get(w)!);
    expect(similarity(data, ocean, ocean)).toBe(1);
    expect(similarity(data, ocean, boat)).toBe(0);
    expect(similarity(data, sea, ocean)).toBeCloseTo(0.8, 2);
    expect(similarity(data, html, ocean)).toBeCloseTo(0.7, 2);
    expect(similarity(data, sea, boat)).toBe(similarity(data, boat, sea));
    expect(similarity(data, sea, boat) * SIM_UNIT).toBeCloseTo(76, 9);
  });

  it('reads a list of words saved with Windows line ends', () => {
    const files = botFiles(SEA);
    const windows = loadBotData({ ...files, vocab: files.vocab.replaceAll('\n', '\r\n') });
    expect(windows.words).toEqual(data.words);
  });

  it.each([
    ['vocab.txt', (f) => ({ ...f, vocab: `${f.vocab}lake\n` }), 'vocab.txt has 6, not 5'],
    ['vectors.i8', (f) => ({ ...f, vectors: f.vectors.slice(1) }), 'vectors.i8 has 24, not 25'],
    [
      'neighbours.bin',
      (f) => ({ ...f, neighbours: f.neighbours.slice(2) }),
      'neighbours.bin has 20, not 22',
    ],
  ] as [string, (files: ReturnType<typeof botFiles>) => ReturnType<typeof botFiles>, string][])(
    'refuses a %s of the wrong size',
    (_, broken, message) => {
      expect(() => loadBotData(broken(botFiles(SEA)))).toThrow(`Bot data (en): ${message}`);
    },
  );
});

describe('findWord', () => {
  const words = (list: string, lang = 'en'): BotData =>
    botData({
      lang,
      ...wordsNear(Object.fromEntries(list.split(' ').map((word) => [word, {}]))),
      cards: [],
    });
  const EN = words('planet pi pie city box wolf knife cafe email rocknroll international russia');
  const found = (typed: string, data = EN) => {
    const id = findWord(data, typed);
    return id === undefined ? undefined : data.words[id];
  };

  it('finds a word as it is in the data', () => {
    expect(found('planet')).toBe('planet');
    expect(findWord(EN, 'pi')).toBe(1);
  });

  it.each([
    ['capitals', 'Planet', 'planet'],
    ['all capitals', 'PLANET', 'planet'],
    ['spaces around it', '  planet ', 'planet'],
    ['full-width letters', 'ｐｌａｎｅｔ', 'planet'],
    ['an accent', 'café', 'cafe'],
    ['a hyphen', 'e-mail', 'email'],
    ['apostrophes', "Rock'n'roll", 'rocknroll'],
  ])('finds a word typed with %s', (_, typed, word) => {
    expect(found(typed)).toBe(word);
  });

  it.each([
    ['planets', 'planet'],
    ["planet's", 'planet'],
    ['boxes', 'box'],
    ['cities', 'city'],
    ['wolves', 'wolf'],
    ['knives', 'knife'],
    ['Cafés', 'cafe'],
  ])('takes the plural %s for %s', (typed, word) => {
    expect(found(typed)).toBe(word);
  });

  it('takes the nearest plural: "pies" is "pie", not "pi"', () => {
    expect(found('pies')).toBe('pie');
    expect(found('pis')).toBe('pi');
  });

  it('prefers the word as typed to a plural of another word', () => {
    const data = words('bus bu news new');
    expect(found('bus', data)).toBe('bus');
    expect(found('news', data)).toBe('news');
  });

  it.each(['interstellar', 'russian', 'planetary', 'plane', 'box-office', 'x', ''])(
    'does not take "%s" for a word that only looks like it',
    (typed) => {
      expect(found(typed)).toBeUndefined();
    },
  );

  it('keeps the capitals of a language that has them, and still finds a word typed small', () => {
    const DE = words('Hund essen Essen', 'de');
    expect(found('Hund', DE)).toBe('Hund');
    expect(found('hund', DE)).toBe('Hund');
    expect(found('HUND', DE)).toBe('Hund');
    expect(found('essen', DE)).toBe('essen');
    expect(found('Essen', DE)).toBe('Essen');
  });

  it('finds a Russian word typed with Ё where the data has Е', () => {
    const RU = words('елка чёрт черт музей', 'ru');
    expect(found('ёлка', RU)).toBe('елка');
    expect(found('Ёлка', RU)).toBe('елка');
    expect(found('чёрт', RU)).toBe('чёрт');
    expect(found('черт', RU)).toBe('черт');
    // Й stays the letter it is: the game compares it as И, and the data does not.
    expect(found('музей', RU)).toBe('музей');
    expect(found('музеи', RU)).toBeUndefined();
  });

  it('strips no ending in a language whose endings are not written yet', () => {
    expect(found('Hunds', words('Hund', 'de'))).toBeUndefined();
  });
});

describe('formsOf', () => {
  it('gives the word as the game compares it, then without each plural ending', () => {
    expect(formsOf('en', 'Fairies')).toEqual(['fairies', 'fairie', 'fairy', 'fairi']);
    expect(formsOf('en', 'wolves')).toEqual(['wolves', 'wolve', 'wolv', 'wolf', 'wolfe']);
    expect(formsOf('en', 'fairy')).toEqual(['fairy']);
    expect(formsOf('de', 'Hunds')).toEqual(['hunds']);
  });
});
