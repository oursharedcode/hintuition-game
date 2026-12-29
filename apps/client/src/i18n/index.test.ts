// SPDX-License-Identifier: AGPL-3.0-only
//
// Every language of the game can be shown, before its text file exists (T-7.1): a stand-in text is
// loaded under its code, as `setLanguage` loads the real one.

import { UI_LANGS } from '@hintuition/shared';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import he from './he.json';
import i18n, { listOf, setLanguage } from './index.ts';
import ru from './ru.json';
import uk from './uk.json';

const page = { lang: 'en', dir: 'ltr' };
const tab = { documentElement: page, title: '' };

beforeAll(() => {
  vi.stubGlobal('document', tab);
});
afterAll(() => {
  vi.unstubAllGlobals();
});

const OTHERS = UI_LANGS.map((l) => l.code).filter((code) => code !== 'en');

/** A stand-in text; `t` itself takes only the keys of the real ones. */
const say = (key: string, values: object = {}): string =>
  (i18n.t as unknown as (key: string, options: object) => string)(key, { ns: 'probe', ...values });

async function show(code: string) {
  i18n.addResourceBundle(code, 'probe', {
    own: code,
    word: '{{word}} · {{count}}',
    many_one: 'one',
    many_other: 'other',
  });
  await i18n.changeLanguage(code);
}

describe('showing a language', () => {
  it.each(OTHERS)('%s shows its own text, never English', async (code) => {
    await show(code);
    expect(say('own')).toBe(code);
  });

  it('counts by the language’s own rules, also for a code with a region', async () => {
    await show('pt-br');
    expect(say('many', { count: 1 })).toBe('one');
    expect(say('many', { count: 5 })).toBe('other');
  });

  it('turns the page right to left for Hebrew, Persian and Arabic alone (HN-I18N-3)', async () => {
    const rtl: string[] = [];
    for (const code of OTHERS) {
      await show(code);
      if (page.dir === 'rtl') rtl.push(code);
    }
    expect(rtl.sort()).toEqual(['ar', 'fa', 'he']);
  });

  it('tells the browser which letter shapes to use', async () => {
    await show('zh');
    expect(page.lang).toBe('zh-Hans');
    await show('yue');
    expect(page.lang).toBe('zh-Hant-HK');
    await show('ja');
    expect(page.lang).toBe('ja');
  });

  it('names the tab after the game, which has a name of its own in three languages (D-31, D-32, D-36)', async () => {
    for (const [code, texts, name] of [
      ['ru', ru, 'НАМЁКИ'],
      ['uk', uk, 'НАТЯКУЇЦІЯ'],
      ['he', he, 'אינטואיציה'],
    ] as const) {
      i18n.addResourceBundle(code, 'translation', texts);
      await i18n.changeLanguage(code);
      expect(tab.title).toBe(name);
    }
    await i18n.changeLanguage('en');
    expect(tab.title).toBe('Hintuition');
  });

  it('shows the language asked for last, though an earlier one’s file arrives after it', async () => {
    let arrive = () => {};
    const slow = new Promise<void>((done) => (arrive = done));
    vi.stubGlobal('fetch', async () => {
      await slow;
      return { ok: true, json: async () => ({}) };
    });
    const first = setLanguage('de');
    await setLanguage('en');
    arrive();
    await first;
    expect(i18n.language).toBe('en');
    await setLanguage('de');
    expect(i18n.language).toBe('de');
  });

  it('walls off a word that runs the other way, in a sentence and in a list', async () => {
    await show('fr');
    expect(say('word', { word: 'שמש', count: 2 })).toBe('\u2068שמש\u2069 · 2');
    expect(say('word', { word: '<b>&', count: 2 })).toBe('<b>& · 2');
    expect(listOf(['Ana', 'דנה'])).toBe('Ana, \u2068דנה\u2069');
    await show('he');
    expect(say('word', { word: 'שמש', count: 2 })).toBe('שמש · 2');
    expect(listOf(['Ana', 'דנה'])).toBe('\u2068Ana\u2069, דנה');
  });
});
