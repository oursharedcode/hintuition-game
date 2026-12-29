// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import type { BotData } from './data.ts';
import { botData } from './fixture.ts';
import { formOfCard, stemsOf } from './forms.ts';

/** Data that knows these words. How close they are to one another does not matter here. */
const knows = (words: string, lang = 'en'): BotData => {
  const all = words.split(' ');
  return botData({ words: all, vectors: all.map(() => [1]), cards: [], lang });
};

const PLAIN = knows(
  'plane fish smoke nut carry shelf global globe cyclist cycle piano pirate circle cube wait ' +
    'mouse sing light flower yogurt',
);

describe('stemsOf', () => {
  it.each([
    ['plane', []],
    ['planes', ['plane']],
    ['fishing', ['fish']],
    ['fishery', ['fish']],
    ['waitress', ['wait']],
    ['smoking', ['smoke']],
    ['smoky', ['smoke']],
    ['cubic', ['cube']],
    ['nutty', ['nut']],
    ['carried', ['carry']],
    ['shelving', ['shelf']],
    ['pianist', ['piano']],
    ['piracy', ['pirate']],
    ['circular', ['circle']],
    ['mice', ['mouse']],
    ['sung', ['sing']],
    ['lit', ['light']],
    ['florist', ['flower']],
    ['yoghurt', ['yogurt']],
  ])('finds what %s is a form of', (word, stems) => {
    expect(stemsOf(PLAIN, word)).toEqual([word, ...stems]);
  });

  it('goes on from each word it finds', () => {
    expect(stemsOf(PLAIN, 'globally')).toEqual(['globally', 'global', 'globe']);
    expect(stemsOf(PLAIN, 'cyclists')).toEqual(['cyclists', 'cyclist', 'cycle']);
  });

  it('counts only words that the bots know', () => {
    expect(stemsOf(PLAIN, 'cherry')).toEqual(['cherry']);
    expect(stemsOf(knows('cher'), 'cherry')).toEqual(['cherry', 'cher']);
  });

  it('compares words as the game does', () => {
    expect(stemsOf(PLAIN, 'Pláne-S')).toEqual(['planes', 'plane']);
  });

  it('knows no forms in a language that has no patterns', () => {
    expect(stemsOf(knows('plane fish', 'ja'), 'planes')).toEqual(['planes']);
  });
});

describe('formOfCard', () => {
  const data = knows('dance sing brow die rise ear earring ox moon');

  it.each([
    ['dancing', 'dance'],
    ['singing', 'singer'],
    ['sang', 'singer'],
    ['die', 'dice'],
    ['rising', 'rose'],
    ['brows', 'eyebrow'],
    ['moons', 'moonlight'],
  ])('says that %s is a form for %s', (word, card) => {
    expect(formOfCard(data, [card])(word)).toBe(true);
  });

  it.each([
    ['another word', 'lunar', 'moon'],
    ['a form of what is in the middle of the card', 'earrings', 'pearl'],
    ['a form of a word of two letters', 'oxen', 'oxygen'],
  ])('lets a bot say %s', (_, word, card) => {
    expect(formOfCard(data, [card])(word)).toBe(false);
  });

  it('looks at each of the cards', () => {
    const isForm = formOfCard(data, ['dance', 'singer']);
    expect(['dancing', 'sang', 'rising'].map(isForm)).toEqual([true, true, false]);
  });
});
