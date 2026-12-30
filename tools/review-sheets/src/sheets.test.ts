// SPDX-License-Identifier: AGPL-3.0-only
//
// Every word and every interface text of a language is in its review sheet, beside its English and
// under a number of its own (T-7.7). The rows are read back from the page that becomes the PDF.
// A language whose bots have their words shows 30 of their hints too (T-7.3).

import { describe, expect, it } from 'vitest';
import { BOT_LANGS } from '@hintuition/shared';
import { WORD_LISTS, wordList } from '../../../apps/worker/src/words/index.ts';
import {
  englishName,
  hintRows,
  REVIEW_LANGS,
  reviewPage,
  textsOf,
  uiLangsOf,
  withoutCount,
  wordRows,
} from './sheets.ts';

const unescape = (html: string) =>
  html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** A table's rows as plain texts, its heads first. A text's key is a cell of its own, the last. */
function rowsOf(lang: (typeof REVIEW_LANGS)[number], id: 'words' | 'texts' | 'hints'): string[][] {
  const table = reviewPage(lang).split(`<table id="${id}"`)[1]!.split('</table>')[0]!;
  return [...table.matchAll(/<tr>(.*?)<\/tr>/gs)].map(([, row]) => {
    const key = /<small>(.*?)<\/small>/s.exec(row!);
    const cells = [...row!.replace(key?.[0] ?? '', '').matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/gs)];
    return [...cells.map((cell) => cell[1]!), ...(key ? [key[1]!] : [])].map(unescape);
  });
}

describe('the review sheets', () => {
  it('are one for each word language but English, each with a name of its own', () => {
    expect(REVIEW_LANGS).toHaveLength(Object.keys(WORD_LISTS).length - 1);
    expect(new Set(REVIEW_LANGS.map(englishName)).size).toBe(REVIEW_LANGS.length);
    expect(englishName('yue')).toBe('Cantonese');
  });

  it('put the English beside its word', () => {
    expect(wordRows('fr')).toContainEqual({ english: 'cloud', word: 'nuage' });
    // An entry that also names its themes.
    expect(wordRows('fr')).toContainEqual({ english: 'lightning', word: 'éclair' });
  });

  it('show both Spanish interfaces side by side', () => {
    expect(rowsOf('es', 'texts')[0]).toEqual([
      'No.',
      'English',
      'Español (Latinoamérica)',
      'Español (España)',
    ]);
  });

  it('run from right to left in the languages that do', () => {
    expect(reviewPage('he')).toContain('<table id="words" dir="rtl">');
    expect(reviewPage('es')).toContain('<table id="words" dir="ltr">');
  });
});

describe('the hints of the bots', () => {
  const withBots = REVIEW_LANGS.filter((lang) => BOT_LANGS.includes(lang));

  it.each(withBots)('are 30 in the %s sheet, each under a number and beside its cards', (lang) => {
    const cards = new Set(wordList(lang).words);
    const [heads, ...rows] = rowsOf(lang, 'hints');
    expect(heads).toEqual(['No.', 'Hint', 'Meant for', 'Other cards on the table']);
    expect(rows.map((row) => row[0])).toEqual(rows.map((_, i) => `B${i + 1}`));
    expect(rows).toHaveLength(30);
    hintRows(lang).forEach((hint, i) => {
      const [, shown, meant, others] = rows[i]!;
      expect(shown).toBe(`${hint.word} ${hint.count}`);
      expect(meant!.split(', ')).toEqual(hint.meant);
      // A 4x5 table has 20 cards, and each is shown once, in one of the two columns.
      const shownCards = [...meant!.split(', '), ...others!.split(', ')];
      expect(new Set(shownCards).size).toBe(shownCards.length);
      expect(shownCards.length).toBeLessThanOrEqual(20);
      expect(shownCards.every((card) => cards.has(card))).toBe(true);
      expect(shownCards).not.toContain(hint.word);
    });
  });

  it('are left out where the bots have no words yet', () => {
    const without = REVIEW_LANGS.find((lang) => !BOT_LANGS.includes(lang))!;
    expect(hintRows(without)).toEqual([]);
    expect(reviewPage(without)).not.toContain('id="hints"');
    expect(reviewPage(without)).not.toContain('computer players');
  });
});

describe.each(REVIEW_LANGS)('the %s sheet', (lang) => {
  it('has every word of the list, in its order and numbered', () => {
    const [, ...rows] = rowsOf(lang, 'words');
    expect(rows.map((row) => row[2])).toEqual(wordList(lang).words);
    expect(rows.map((row) => row[0])).toEqual(rows.map((_, i) => `${i + 1}`));
    expect(rows.every((row) => row[1])).toBe(true);
  });

  it('has every interface text, numbered and beside its English', () => {
    const [, ...rows] = rowsOf(lang, 'texts');
    expect(rows.map((row) => row[0])).toEqual(rows.map((_, i) => `T${i + 1}`));
    const english = textsOf('en');
    uiLangsOf(lang).forEach(({ code }, i) => {
      const shown = new Map(rows.map((row) => [row.at(-1)!, row[2 + i]!]));
      for (const [key, value] of textsOf(code)) expect(shown.get(key), key).toBe(value);
    });
    for (const row of rows) {
      const own = english.get(row.at(-1)!);
      if (own !== undefined) expect(row[1]).toBe(own);
      expect(row[1]).not.toBe('');
    }
    // Every English text is there too, whatever ways of counting the language has.
    const keys = new Set(rows.map((row) => withoutCount(row.at(-1)!)));
    expect([...english.keys()].filter((key) => !keys.has(withoutCount(key)))).toEqual([]);
  });
});
