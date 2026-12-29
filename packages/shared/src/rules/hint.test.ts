// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { checkHint, letterCount, normalizeWord } from './hint.ts';
import type { Game } from './types.ts';

const board = (words: string[]): Pick<Game, 'words' | 'revealed'> => ({
  words,
  revealed: words.map(() => null),
});
const EMPTY = board([]);

describe('normalizeWord', () => {
  it('ignores case and accents on Latin letters', () => {
    expect(normalizeWord('Café')).toBe('cafe');
    expect(normalizeWord('ÉCOLE')).toBe('ecole');
    expect(normalizeWord('Ångström')).toBe('angstrom');
  });

  it('treats ß as ss', () => {
    expect(normalizeWord('Straße')).toBe('strasse');
    expect(normalizeWord('STRASSE')).toBe('strasse');
  });

  it('treats œ as oe and æ as ae', () => {
    expect(normalizeWord('Œuf')).toBe('oeuf');
    expect(normalizeWord('cœur')).toBe(normalizeWord('coeur'));
    expect(normalizeWord('ex æquo')).toBe('ex aequo');
  });

  it('matches ё with е and й with и in Cyrillic', () => {
    expect(normalizeWord('Ёлка')).toBe('елка');
    expect(normalizeWord('чай')).toBe(normalizeWord('чаи'));
  });

  it('turns full-width and half-width forms into the usual ones (NFKC)', () => {
    expect(normalizeWord('ＲＩＶＥＲ')).toBe('river');
    expect(normalizeWord('ｶﾞ')).toBe(normalizeWord('ガ'));
  });

  it('keeps marks that are part of the letter in other scripts', () => {
    expect(normalizeWord('पेड़')).not.toBe(normalizeWord('पेड'));
    expect(normalizeWord('கை')).not.toBe(normalizeWord('க'));
    expect(normalizeWord('が')).not.toBe(normalizeWord('か'));
    expect(normalizeWord('바다')).toBe('바다');
  });
});

describe('normalizeWord: one word typed in two ways', () => {
  it.each([
    ['an apostrophe, straight or curly', "м'ята", 'м’ята'],
    ['the Ukrainian letter apostrophe', "м'ята", 'мʼята'],
    ['a hyphen', 'rainbow', 'rain-bow'],
    ['Hebrew vowel marks', 'כלב', 'כֶּלֶב'],
    ['a Hebrew geresh', "ג'ירפה", 'ג׳ירפה'],
    ['Arabic vowel marks', 'كلب', 'كَلْب'],
    ['a stretched Arabic letter', 'قمر', 'قمـــر'],
    ['the Arabic alefs', 'أسد', 'اسد'],
    ['the last yeh and heh of Arabic', 'مدرسة', 'مدرسه'],
    ['Arabic and Persian kaf and yeh', 'کتابی', 'كتابي'],
    ['the Persian half-space', 'کتاب‌خانه', 'کتابخانه'],
    ['the two Hindi nasals', 'पंखा', 'पङ्खा'],
    ['the Hindi moon dot', 'चाँद', 'चांद'],
    ['the dot under a Hindi loan letter', 'ज़मीन', 'जमीन'],
    ['the precomposed Hindi loan letter', 'फ़ोन', '\u095Eोन'],
    ['hiragana and katakana', 'ねこ', 'ネコ'],
    ['Yoruba tone marks', 'ọkọ̀', 'ọkọ'],
  ])('%s', (_, a, b) => {
    expect(a).not.toBe(b);
    expect(normalizeWord(a)).toBe(normalizeWord(b));
  });

  it('keeps different words apart', () => {
    expect(normalizeWord('दिन')).not.toBe(normalizeWord('दीन'));
    expect(normalizeWord('மரம்')).not.toBe(normalizeWord('மாரம்'));
    expect(normalizeWord('はし')).not.toBe(normalizeWord('はじ'));
    expect(normalizeWord('سمك')).not.toBe(normalizeWord('سماء'));
  });
});

describe('letterCount', () => {
  it('counts a letter with its marks once', () => {
    expect(letterCount('é')).toBe(1);
    expect(letterCount('தமிழ்')).toBe(3);
    expect(letterCount('海洋')).toBe(2);
  });
});

describe('checkHint: the word itself', () => {
  const check = (word: string, lang = 'en') => checkHint(word, EMPTY, lang);

  it('accepts a word, trimmed, with its case kept', () => {
    expect(check('  River ')).toEqual({ ok: true, word: 'River' });
    expect(check('ＲＩＶＥＲ')).toEqual({ ok: true, word: 'RIVER' });
  });

  it.each(['e-mail', "rock'n'roll", 'rock’n’roll', 'ג׳ירפה', 'カレーライス', '바다', 'தமிழ்'])(
    'accepts %s',
    (word) => {
      expect(check(word)).toEqual({ ok: true, word });
    },
  );

  it.each(['کتاب‌خانه', 'क्‍षेत्र', 'সূর্য', 'తెలుగు', 'שוקולד', "סנדוויץ'", 'סנדוויץ׳', 'ẹyẹ'])(
    'accepts %s, spelled as its script needs',
    (word) => {
      expect(check(word)).toEqual({ ok: true, word });
    },
  );

  it.each(['oce\u200Can', 'мо\u200Dре', 'کتاب\u200C', "ocean'"])(
    'refuses %j for a joiner or an apostrophe where the script has none',
    (word) => {
      expect(check(word)).toEqual({ ok: false, reason: 'bad-char' });
    },
  );

  it.each(['', '   '])('refuses %j as empty', (word) => {
    expect(check(word)).toEqual({ ok: false, reason: 'empty' });
  });

  it.each(['two words', 'two\twords', 'two　words'])('refuses %j for its space', (word) => {
    expect(check(word)).toEqual({ ok: false, reason: 'has-space' });
  });

  it.each(['r2d2', 'river４', 'river①', 'river²', 'river٣'])('refuses %s for its digit', (word) => {
    expect(check(word)).toEqual({ ok: false, reason: 'has-digit' });
  });

  it.each(['river!', 'river😀', '-river', 'river-', 'e--mail', "rock''roll", '#', 'a​b'])(
    'refuses %j for a character that is not a letter',
    (word) => {
      expect(check(word)).toEqual({ ok: false, reason: 'bad-char' });
    },
  );

  it('allows 24 letters in spaced languages, counting a letter with its marks once', () => {
    expect(check('a'.repeat(24)).ok).toBe(true);
    expect(check('a'.repeat(25))).toEqual({ ok: false, reason: 'too-long' });
    expect(check('கி'.repeat(24), 'ta').ok).toBe(true);
    expect(check('கி'.repeat(25), 'ta')).toEqual({ ok: false, reason: 'too-long' });
  });

  it.each(['ja', 'zh', 'yue'])('allows 8 characters in %s', (lang) => {
    expect(check('海'.repeat(8), lang).ok).toBe(true);
    expect(check('海'.repeat(9), lang)).toEqual({ ok: false, reason: 'too-long' });
  });
});

describe('checkHint: against the board', () => {
  const game = board(['Ocean', 'ant', 'ox', 'Straße', 'café', 'Ёлка', 'தமிழ்', 'மழை']);
  const check = (word: string) => checkHint(word, game, 'en');
  const clash = (reason: string, card: number) => ({ ok: false, reason, card });

  it('refuses a board word, ignoring case and accents', () => {
    expect(check('OCEAN')).toEqual(clash('same-as-card', 0));
    expect(check('STRASSE')).toEqual(clash('same-as-card', 3));
    expect(check('cafe')).toEqual(clash('same-as-card', 4));
    expect(check('елка')).toEqual(clash('same-as-card', 5));
  });

  it('refuses a hint that contains a board word of 3 or more letters', () => {
    expect(check('oceanic')).toEqual(clash('contains-card', 0));
    expect(check('giant')).toEqual(clash('contains-card', 1));
    expect(check('Strassenbahn')).toEqual(clash('contains-card', 3));
    expect(check('cafeteria')).toEqual(clash('contains-card', 4));
    expect(check('தமிழ்நாடு')).toEqual(clash('contains-card', 6));
  });

  it('refuses a hint of 3 or more letters inside a board word', () => {
    expect(check('cea')).toEqual(clash('inside-card', 0));
  });

  it('allows containment of 1 or 2 letters', () => {
    expect(check('box').ok).toBe(true);
    expect(check('ca').ok).toBe(true);
    expect(check('மழைக்காலம்').ok).toBe(true);
  });

  it('skips revealed cards', () => {
    const played = { ...game, revealed: game.revealed.map((r, i) => (i === 0 ? 'blue' : r)) };
    expect(checkHint('oceanic', played, 'en')).toEqual({ ok: true, word: 'oceanic' });
  });

  it('checks the form before the board', () => {
    expect(check('ocean!')).toEqual({ ok: false, reason: 'bad-char' });
  });
});

describe('checkHint: containment in ja, zh and yue applies at any length', () => {
  const zh = board(['海', '海洋', '山']);

  it('zh', () => {
    expect(checkHint('海', zh, 'zh')).toEqual({ ok: false, reason: 'same-as-card', card: 0 });
    expect(checkHint('大海', zh, 'zh')).toEqual({ ok: false, reason: 'contains-card', card: 0 });
    expect(checkHint('洋', zh, 'zh')).toEqual({ ok: false, reason: 'inside-card', card: 1 });
    expect(checkHint('火山口', zh, 'zh')).toEqual({ ok: false, reason: 'contains-card', card: 2 });
    expect(checkHint('天空', zh, 'zh')).toEqual({ ok: true, word: '天空' });
  });

  it('yue', () => {
    const yue = board(['火']);
    expect(checkHint('火山', yue, 'yue')).toEqual({ ok: false, reason: 'contains-card', card: 0 });
  });

  it('ja', () => {
    const ja = board(['いぬ', 'ねこ']);
    expect(checkHint('こいぬ', ja, 'ja')).toEqual({ ok: false, reason: 'contains-card', card: 0 });
    expect(checkHint('ね', ja, 'ja')).toEqual({ ok: false, reason: 'inside-card', card: 1 });
  });

  it('but not in other languages', () => {
    expect(checkHint('大海', zh, 'en')).toEqual({ ok: true, word: '大海' });
  });
});

describe('checkHint: containment where a letter is a syllable', () => {
  it.each([
    ['ko', '나무', '나무꾼'],
    ['hi', 'चाँद', 'चांदनी'],
    ['bn', 'নদী', 'নদীপথ'],
    ['te', 'మేఘం', 'మేఘంలో'],
    ['ta', 'மழை', 'மழைக்காலம்'],
  ])('%s refuses a hint that contains a card of 2 letters', (lang, card, hint) => {
    expect(letterCount(card)).toBe(2);
    expect(checkHint(hint, board([card]), lang)).toEqual({
      ok: false,
      reason: 'contains-card',
      card: 0,
    });
  });

  it('allows a card of 1 letter in it', () => {
    expect(checkHint('손님', board(['손']), 'ko').ok).toBe(true);
  });
});

describe('checkHint: a card with "the" in front', () => {
  it.each([
    ['he', 'ים', 'הים'],
    ['ar', 'يد', 'اليد'],
  ])('%s refuses it, also for a card of 2 letters', (lang, card, hint) => {
    const refused = { ok: false, reason: 'same-as-card', card: 0 };
    expect(checkHint(hint, board([card]), lang)).toEqual(refused);
    expect(checkHint(card, board([hint]), lang)).toEqual(refused);
  });

  it('leaves a word that only starts with the same letter alone', () => {
    expect(checkHint('רכב', board(['הר']), 'he').ok).toBe(true);
    expect(checkHint('הר', board(['רכב']), 'he').ok).toBe(true);
  });
});

describe('checkHint: a Hebrew letter in its final shape', () => {
  it.each([
    ['מלך', 'מלכים'],
    ['כנף', 'כנפיים'],
    ['שעון', 'שעונים'],
  ])('is the same letter, so %s is inside %s', (card, hint) => {
    expect(checkHint(hint, board([card]), 'he')).toEqual({
      ok: false,
      reason: 'contains-card',
      card: 0,
    });
  });
});
