// SPDX-License-Identifier: AGPL-3.0-only
//
// Every word list keeps the rules for card words (BOTS §2.2, HN-I18N-2). A new list needs a line
// in `RULES` and nothing else.

import { describe, expect, it } from 'vitest';
import { checkHint, letterCount, normalizeWord, THEMES } from '@hintuition/shared';
import type { WordList } from '@hintuition/shared';
import { wordList, WORD_LISTS } from './index.ts';
import { readEntries, translated } from './translated.ts';

/** The fewest words of a list (HN-I18N-2). */
const READY = 400;

/** The most cards one theme gives a board of two: half of 25, rounded up (HN-PLAY-9). */
const HALF_BOARD = 13;

/** The letters of the scripts that need more than a range. */
const UK = 'а-щьюяґєії';
const HE = 'א-ת';
const FA = 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءأؤئ';

interface Rule {
  /** The list's own letters, in the form its words are written in. */
  letters: RegExp;
  /** The most letters of a word, as a reader counts them: more would not fit a phone's card. */
  longest: number;
  /** The fewest; 3 where nothing is said (BOTS §2.2). */
  shortest?: number;
}

/**
 * A translated list may have 12 letters (owner, 2026-12-22). German nouns are written with their
 * capital; an Indonesian word may be a doubled one, such as kupu-kupu; Ukrainian and Swahili
 * have an apostrophe (м’яч, ng’ombe), Hebrew a geresh (ג׳ירפה) and Persian a half-space. Yoruba
 * writes the tone of ẹ and ọ as a mark of its own (ẹ̀), since no single letter has both.
 *
 * Where a letter is a syllable or a whole word, the counts differ (D-30). A hint is checked
 * against cards of two letters or more in ko, hi, bn, te and ta (HN-PLAY-5), so their cards have
 * at least two. A Chinese, Cantonese or Japanese card has at least two as well: a card of one
 * character would refuse every hint with that character in it. These letters are twice as wide
 * as Latin ones, so the longest word is shorter: four characters fill a Chinese card as twelve
 * letters fill an English one, and so do six kana or Hangul blocks.
 */
const RULES: Record<keyof typeof WORD_LISTS, Rule> = {
  en: { letters: /^[a-z]+$/, longest: 10 },
  fr: { letters: /^[a-zàâæçéèêëîïôœùûüÿ]+$/, longest: 12 },
  de: { letters: /^[A-ZÄÖÜ][a-zäöüß]+$/, longest: 12 },
  ru: { letters: /^[а-я]+$/, longest: 12 },
  id: { letters: /^[a-z]+(-[a-z]+)?$/, longest: 12 },
  it: { letters: /^[a-zàèéìòù]+$/, longest: 12 },
  zh: { letters: /^\p{Script=Han}+$/u, longest: 4, shortest: 2 },
  yue: { letters: /^\p{Script=Han}+$/u, longest: 4, shortest: 2 },
  ja: {
    letters: /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u,
    longest: 6,
    shortest: 2,
  },
  ko: { letters: /^[가-힣]+$/u, longest: 6, shortest: 2 },
  pt: { letters: /^[a-zàáâãçéêíóôõú]+$/, longest: 12 },
  es: { letters: /^[a-záéíñóúü]+$/, longest: 12 },
  uk: { letters: new RegExp(`^[${UK}]+(?:’[${UK}]+)?$`, 'u'), longest: 12 },
  he: { letters: new RegExp(`^[${HE}]+(?:׳[${HE}]*)?$`, 'u'), longest: 12 },
  fa: { letters: new RegExp(`^[${FA}]+(?:\u200C[${FA}]+)*$`, 'u'), longest: 12 },
  ta: { letters: /^\p{Script=Tamil}+$/u, longest: 9, shortest: 2 },
  hi: { letters: /^\p{Script=Devanagari}+$/u, longest: 8, shortest: 2 },
  te: { letters: /^\p{Script=Telugu}+$/u, longest: 8, shortest: 2 },
  bn: { letters: /^\p{Script=Bengali}+$/u, longest: 8, shortest: 2 },
  ar: { letters: /^[\u0621-\u063A\u0641-\u064A]+$/u, longest: 12 },
  sw: { letters: /^[a-z]+(?:’[a-z]+)?$/u, longest: 12 },
  yo: { letters: /^(?:[ẹọ][\u0300\u0301]|[a-zàáèéìíòóùúẹọṣńǹḿ])+$/u, longest: 12 },
};

/** The fewest letters of a card word where its list names none (BOTS §2.2). */
const SHORTEST = 3;

/**
 * Pairs of cards where one word is inside the other by chance, with unrelated meanings: "лес"
 * (forest) in "колесо" (wheel). A word inside its own compound, such as "Schuh" in "Handschuh", is
 * two forms of one card and is never listed here (BOTS §2.2).
 */
const UNRELATED: Partial<Record<keyof typeof WORD_LISTS, [string, string][]>> = {
  en: [
    ['elf', 'shelf'],
    ['star', 'mustard'],
  ],
  fr: [
    ['lac', 'glacier'],
    ['lac', 'glaçon'],
    ['train', 'traîneau'],
    ['arbre', 'marbre'],
    ['thé', 'labyrinthe'],
  ],
  de: [
    ['Affe', 'Giraffe'],
    ['Wein', 'Schwein'],
    ['Wal', 'Wald'],
    ['Wal', 'Walnuss'],
    ['Wal', 'Anwalt'],
    ['Küche', 'Kuchen'],
  ],
  id: [
    ['awan', 'bawang'],
    ['bulan', 'ambulans'],
    ['peta', 'petani'],
    ['jam', 'jamur'],
    ['peta', 'petasan'],
  ],
  ru: [
    ['лес', 'колесо'],
    ['лес', 'телескоп'],
    ['кран', 'экран'],
    ['елка', 'белка'],
    ['елка', 'тарелка'],
    ['пушка', 'хлопушка'],
    ['лев', 'королева'],
    ['лес', 'лестница'],
    ['рис', 'кристалл'],
  ],
  pt: [
    ['maçã', 'macaco'],
    ['uva', 'luva'],
    ['dado', 'soldado'],
  ],
  es: [
    ['pan', 'panda'],
    ['pan', 'campana'],
    ['pan', 'tulipán'],
    ['coco', 'cocodrilo'],
    ['ajo', 'cajón'],
    ['lobo', 'globo'],
    ['rana', 'araña'],
    ['dado', 'soldado'],
    ['hada', 'almohada'],
    ['pollo', 'repollo'],
    ['cerdo', 'sacerdote'],
  ],
  yue: [['士多', '士多啤梨']],
  ja: [
    ['パン', 'パンダ'],
    ['ベル', 'ベルト'],
    ['ボール', '段ボール'],
  ],
  ko: [
    ['다리', '사다리'],
    ['다리', '다리미'],
    ['팽이', '달팽이'],
    ['구리', '개구리'],
    ['아몬드', '다이아몬드'],
  ],
  uk: [
    ['бик', 'кубик'],
    ['коза', 'козак'],
    ['мед', 'медуза'],
    ['мед', 'медаль'],
    ['камін', 'камінь'],
    ['ніж', 'сніжинка'],
    ['суп', 'супутник'],
  ],
  he: [
    ['שוק', 'שוקולד'],
    ['שוק', 'שקשוקה'],
    ['דוב', 'דובדבן'],
    ['יין', 'לוויין'],
    ['תות', 'תותח'],
    ['עין', 'גרעין'],
    ['כיס', 'כיסא'],
    ['פסל', 'ספסל'],
    ['בול', 'אמבולנס'],
    ['בוץ', 'קיבוץ'],
    ['דלי', 'מדליה'],
    ['קוף', 'מיקרוסקופ'],
    ['קוף', 'טלסקופ'],
    ['יין', 'אוקיינוס'],
    ['מגן', 'מגנט'],
  ],
  fa: [
    ['موز', 'موزه'],
    ['اسب', 'اسباب‌بازی'],
    ['شیر', 'شمشیر'],
    ['رشته', 'فرشته'],
    ['ابر', 'ابرو'],
    ['انگور', 'کانگورو'],
    ['برگ', 'همبرگر'],
  ],
  ta: [
    ['கல்', 'பொங்கல்'],
    ['வாளி', 'உளவாளி'],
  ],
  hi: [
    ['ग्रह', 'संग्रहालय'],
    ['केक', 'केकड़ा'],
    ['गाय', 'गायक'],
    ['पुल', 'पुलिसवाला'],
    ['बस', 'बस्ता'],
    ['जेब', 'ज़ेबरा'],
    ['लेंस', 'एंबुलेंस'],
  ],
  te: [
    ['పులి', 'పులిహోర'],
    ['కప్ప', 'పైకప్పు'],
    ['తెర', 'కత్తెర'],
    ['కొమ్మ', 'కొమ్ము'],
    ['కారు', 'కళాకారుడు'],
  ],
  bn: [
    ['তারা', 'একতারা'],
    ['পাতা', 'হাসপাতাল'],
    ['ফল', 'মাফলার'],
    ['মাছ', 'মৌমাছি'],
    ['হাড়', 'পাহাড়'],
    ['চুড়ি', 'খিচুড়ি'],
    ['বক', 'চুম্বক'],
  ],
  ar: [
    ['سلة', 'سلسلة'],
    ['سيف', 'فسيفساء'],
    ['مطر', 'مطرقة'],
    ['ملاك', 'ملاكم'],
  ],
  sw: [
    ['taa', 'gitaa'],
    ['embe', 'pembe'],
    ['embe', 'jembe'],
    ['embe', 'wembe'],
    ['wali', 'mwalimu'],
    ['jini', 'injini'],
    ['kuku', 'sikukuu'],
    ['ndoo', 'kondoo'],
    ['uji', 'theluji'],
    ['kiti', 'tikiti'],
    ['kiti', 'msikiti'],
    ['nguo', 'ufunguo'],
    ['ngumi', 'nyangumi'],
    ['mti', 'mtindi'],
  ],
  yo: [
    ['odò', 'òdòdó'],
    ['omi', 'òmìrán'],
    ['iyán', 'iyanrìn'],
    ['ilé', 'ìlẹ̀kẹ̀'],
    ['ẹsẹ̀', 'fèrèsé'],
    ['fèrè', 'fèrèsé'],
  ],
};

const LISTS = Object.entries(WORD_LISTS) as [keyof typeof WORD_LISTS, WordList][];

describe.each(LISTS)('the %s word list', (lang, { words, themes }) => {
  it('has enough words', () => {
    expect(words.length).toBeGreaterThanOrEqual(READY);
  });

  it('never has one word twice, in any spelling', () => {
    const seen = new Map<string, string>();
    for (const word of words) {
      const form = normalizeWord(word);
      expect(seen.get(form), `${word} is already in the list`).toBeUndefined();
      seen.set(form, word);
    }
  });

  it('never has one word inside another, unless only the letters happen to match', () => {
    const forms = words.map(normalizeWord);
    const pairs = forms.flatMap((inner) =>
      forms.filter((outer) => outer !== inner && outer.includes(inner)).map((o) => `${inner} ${o}`),
    );
    const unrelated = (UNRELATED[lang] ?? []).map((pair) => pair.map(normalizeWord).join(' '));
    expect(
      pairs.filter((pair) => !unrelated.includes(pair)),
      'not in UNRELATED',
    ).toEqual([]);
    expect(
      unrelated.filter((pair) => !pairs.includes(pair)),
      'no longer in the list',
    ).toEqual([]);
  });

  it('has only single words in its own letters, short enough for a card', () => {
    const { letters, longest, shortest = SHORTEST } = RULES[lang];
    for (const word of words) {
      expect(word).toMatch(letters);
      expect(word, 'is written in its usual form').toBe(word.normalize('NFKC'));
      expect(letterCount(word), word).toBeGreaterThanOrEqual(shortest);
      expect(letterCount(word), word).toBeLessThanOrEqual(longest);
      // A word that could not be a hint has a space, a digit or a stray sign in it.
      expect(checkHint(word, { words: [], revealed: [] }, lang).ok, word).toBe(true);
    }
  });

  it('has every theme, with words of the list alone and none twice', () => {
    for (const theme of THEMES) {
      const own = themes[theme] ?? [];
      expect(new Set(own).size, theme).toBe(own.length);
      expect(
        own.filter((w) => !words.includes(w)),
        theme,
      ).toEqual([]);
    }
  });

  it('can fill a board from any two themes', () => {
    for (const a of THEMES) {
      for (const b of THEMES) {
        if (a === b) continue;
        const without = themes[a]!.filter((w) => !themes[b]!.includes(w));
        expect(without.length, `${a} without ${b}`).toBeGreaterThanOrEqual(HALF_BOARD);
      }
    }
  });
});

describe('translated', () => {
  it('puts a word in the themes of its English card, or in those it names', () => {
    expect(
      translated(
        'horse=лошадь castle@home+tales=замок desert@earth=пустыня safe@=сейф sack@christmas26=мешок',
      ),
    ).toMatchObject({
      words: ['лошадь', 'замок', 'пустыня', 'сейф', 'мешок'],
      themes: {
        animals: ['лошадь'],
        home: ['замок'],
        tales: ['замок'],
        earth: ['пустыня'],
        christmas26: ['мешок'],
      },
    });
  });

  it('refuses an entry that says too little or names an unknown theme', () => {
    expect(() => readEntries('лошадь')).toThrow(/not english=word/);
    expect(() => readEntries('desert=пустыня')).toThrow(/no such card/);
    expect(() => readEntries('desert@sand=пустыня')).toThrow(/unknown theme/);
  });
});

describe('wordList', () => {
  it('gives a room the list of its word language, and English for a code without one', () => {
    expect(wordList('ru')).toBe(WORD_LISTS.ru);
    expect(wordList('en')).toBe(WORD_LISTS.en);
    expect(wordList('xx')).toBe(WORD_LISTS.en);
  });
});
