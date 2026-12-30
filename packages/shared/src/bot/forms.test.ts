// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import type { BotData } from './data.ts';
import { botData } from './fixture.ts';
import { formOfCard, rootsOf, stemsOf } from './forms.ts';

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

describe('rootsOf', () => {
  it.each([
    ['an ending', 'гора', 'гор'],
    ['the ending of an adjective, then its suffix', 'лесной', 'лес'],
    ['the suffix of a noun', 'лесник', 'лес'],
    ['one suffix after another', 'снеговик', 'снег'],
    ['a prefix', 'подводный', 'вод'],
    ['the ending of a verb', 'варить', 'вар'],
    ['a vowel that comes and goes', 'огонь', 'огн'],
    ['the sound that takes turns with another', 'ручка', 'рук'],
    ['the Б that makes a noun, then the other sound', 'дружба', 'друг'],
    ['a root from the list', 'львица', 'лев'],
    ['a root at the end of the word, from the list', 'диктофон', 'фон'],
  ])('cuts %s: %s has %s', (_, word, root) => {
    expect(rootsOf('ru', word)).toContain(root);
  });

  it('keeps the word itself, and the vowel that ends a whole word', () => {
    expect(rootsOf('ru', 'радио')).toEqual(['радио', 'ради']);
  });

  it('cuts nothing from a word of the list of whole words', () => {
    expect(rootsOf('ru', 'белка')).toEqual(['белка', 'белк']);
    expect(rootsOf('ru', 'завод')).toEqual(['завод']);
  });

  it('cuts no suffix of an adjective from a noun', () => {
    expect(rootsOf('ru', 'корова')).toEqual(['корова', 'коров']);
  });

  it('takes a joined word apart only when it is a word to say', () => {
    expect(rootsOf('ru', 'снегопад')).not.toContain('пад');
    expect(rootsOf('ru', 'снегопад', true)).toEqual(expect.arrayContaining(['снег', 'пад']));
  });

  it('cuts the prefix of the second part of a joined word', () => {
    expect(rootsOf('ru', 'аудиозапись', true)).toEqual(expect.arrayContaining(['запис', 'пис']));
  });

  it('reads an adverb only in a word to say: a card that ends in О is a noun', () => {
    expect(rootsOf('ru', 'снежно', true)).toContain('снег');
    expect(rootsOf('ru', 'пятно')).toEqual(['пятно', 'пятн']);
  });

  it('writes a root as the game compares words, and without Ь', () => {
    expect(rootsOf('ru', 'Тюрьма')).toContain('тюрм');
    expect(rootsOf('ru', 'ёлка')).toContain('ел');
    expect(rootsOf('ru', 'чайник')).toContain('чаи');
  });

  it('counts no root of two letters but the few of the list', () => {
    expect(rootsOf('ru', 'ежик')).toContain('еж');
    expect(rootsOf('ru', 'ящик')).not.toContain('ящ');
  });

  it('has no roots in a language without lists', () => {
    expect(rootsOf('en', 'forest')).toEqual([]);
    expect(rootsOf('uk', 'лісовий')).toEqual([]);
  });
});

describe('formOfCard in Russian', () => {
  const data = knows('лес', 'ru');

  it.each([
    ['лесной', 'лес'],
    ['лесник', 'лес'],
    ['кошачий', 'кошка'],
    ['птичка', 'птица'],
    ['зайчик', 'заяц'],
    ['солнышко', 'солнце'],
    ['подводный', 'водопад'],
    ['снегопад', 'водопад'],
    ['вертолёт', 'самолет'],
    ['писать', 'письмо'],
    ['болезнь', 'больница'],
    ['благодарность', 'подарок'],
    ['молочный', 'молоко'],
    ['беличий', 'белка'],
    ['облачно', 'облако'],
    ['тюремный', 'тюрьма'],
    ['врата', 'ворота'],
    ['автомобиль', 'автобус'],
    ['порт', 'аэропорт'],
    ['горнолыжный', 'гора'],
    ['крытый', 'крыша'],
    ['светлый', 'свеча'],
    ['поехать', 'поезд'],
    ['аудиозапись', 'письмо'],
    ['крашеный', 'краска'],
    ['замыкание', 'замок'],
    ['полотно', 'полотенце'],
    ['санузел', 'сантехник'],
  ])('says that %s is made from the card %s, or with it', (word, card) => {
    expect(formOfCard(data, [card])(word)).toBe(true);
  });

  it.each([
    ['белый', 'белка'],
    ['вода', 'завод'],
    ['вода', 'водитель'],
    ['колесо', 'кольцо'],
    ['чашка', 'каша'],
    ['корова', 'корона'],
    ['город', 'гора'],
    ['мороз', 'море'],
    ['бабушка', 'бабочка'],
    ['радость', 'радио'],
    ['палочка', 'палец'],
    ['костёр', 'кость'],
    ['королева', 'лев'],
    ['паутина', 'паук'],
    ['крыло', 'крыша'],
    ['красный', 'краска'],
    ['полотно', 'полка'],
  ])('lets a bot say %s beside the card %s', (word, card) => {
    expect(formOfCard(data, [card])(word)).toBe(false);
  });

  it('looks at each of the cards', () => {
    const isForm = formOfCard(data, ['лес', 'кошка']);
    expect(['лесник', 'кошачий', 'собачий'].map(isForm)).toEqual([true, true, false]);
  });
});
