// SPDX-License-Identifier: AGPL-3.0-only
import type { Game, WordLang } from './types.ts';

/**
 * Why a hint was refused (HN-PLAY-5). Codes, not text: the client shows each one in the
 * player's language. The board reasons also name the card.
 */
export type HintReason = FormReason | BoardReason;
type FormReason = 'empty' | 'has-space' | 'too-long' | 'has-digit' | 'bad-char';
type BoardReason = 'same-as-card' | 'contains-card' | 'inside-card';

export type HintCheck =
  | { ok: true; word: string }
  | { ok: false; reason: FormReason }
  | { ok: false; reason: BoardReason; card: number };

/** Languages written without spaces: shorter hints, and containment at any length. */
const isCjk = (lang: WordLang): boolean => lang === 'ja' || lang === 'zh' || lang === 'yue';

/** Languages whose letter is a whole syllable: two of them are already a word like "moon". */
const SYLLABIC: readonly WordLang[] = ['ko', 'hi', 'bn', 'te', 'ta'];

/** The shortest word that may not be inside another one, in letters. */
export const minContained = (lang: WordLang): number =>
  isCjk(lang) ? 1 : SYLLABIC.includes(lang) ? 2 : 3;

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Length as a reader sees it: a letter with its marks counts once. */
export const letterCount = (word: string): number => [...segmenter.segment(word)].length;

/**
 * Letters (with their marks), with a single hyphen, apostrophe, Hebrew geresh or joiner allowed
 * between two letters: "e-mail", "rock'n'roll".
 */
const WORD = /^\p{L}\p{M}*(?:[-'’׳\u200C\u200D]?\p{L}\p{M}*)*$/u;

/** A Hebrew word may end in a geresh, which writes a sound: סנדוויץ׳. */
const LAST_GERESH = /^(\p{Script=Hebrew}.*)['’׳]$/u;

/**
 * The invisible joiners are spelling in Persian (its half-space) and in the Indian scripts. In
 * any other script they would only hide a card's word, so they are refused there.
 */
const JOINER = /\u200C|\u200D/u;
const JOINING =
  /^[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Telugu}\p{Script=Tamil}\p{M}\p{P}\u200C\u200D]+$/u;

/** What stands between letters and says nothing about which word it is; U+02BC is Ukrainian. */
const SEPARATOR = /[-'’‘ʼ׳\u0640\u200C\u200D]/gu;

/**
 * Marks on Latin, Greek and Cyrillic letters are accents, and on Hebrew and Arabic letters vowels
 * that are mostly left out. In other scripts they are part of the letter and are kept.
 */
const OPTIONAL_MARKS =
  /(\p{Script=Latin}|\p{Script=Greek}|\p{Script=Cyrillic}|\p{Script=Hebrew}|\p{Script=Arabic})\p{M}+/gu;

/**
 * One spelling for letters people type in more than one way. Alef with a hamza or madda needs no
 * line here: it loses that as a mark.
 */
const SAME_LETTER = new Map([
  ['ß', 'ss'],
  // French: œuf is often typed oeuf.
  ['œ', 'oe'],
  ['æ', 'ae'],
  // Hebrew: five letters take another shape at the end of a word, so מלך is inside מלכים.
  ['ך', 'כ'],
  ['ם', 'מ'],
  ['ן', 'נ'],
  ['ף', 'פ'],
  ['ץ', 'צ'],
  // Arabic and Persian keyboards: kaf, yeh, alef maksura, heh with dots, Persian heh, alef wasla.
  ['\u06A9', '\u0643'],
  ['\u06CC', '\u064A'],
  ['\u0649', '\u064A'],
  ['\u0629', '\u0647'],
  ['\u06D5', '\u0647'],
  ['\u0671', '\u0627'],
  // Hindi: the moon dot is often written as the plain one.
  ['\u0901', '\u0902'],
]);
const VARIANT = new RegExp([...SAME_LETTER.keys()].join('|'), 'gu');

/** Hindi writes a nasal before a consonant as a half letter or as a dot: हिन्दी, हिंदी. */
const HINDI_NASAL = /[\u0919\u091E\u0923\u0928\u092E]\u094D(?=[\u0915-\u0939])/gu;

/**
 * Hindi marks the sounds of loanwords with a dot under क ख ग ज फ, or leaves it out: ज़मीन, जमीन.
 * Under ड and ढ the dot makes another letter (पेड़), so it stays there.
 */
const HINDI_NUKTA = /([\u0915\u0916\u0917\u091C\u092B])\u093C/gu;

/** Katakana, which is hiragana 0x60 higher. */
const KATAKANA = /[\u30A1-\u30F6]/gu;
const toHiragana = (kana: string): string => String.fromCodePoint(kana.codePointAt(0)! - 0x60);

/**
 * The form used to compare words, in which spellings of one word are equal (HN-PLAY-5): NFKC,
 * lower case, no accents or optional marks, no hyphens, apostrophes or joiners, and one letter
 * for each group in `SAME_LETTER` (so ё matches е, ß matches ss, and ねこ matches ネコ).
 */
export function normalizeWord(word: string): string {
  return word
    .normalize('NFKC')
    .toLowerCase()
    .replace(SEPARATOR, '')
    .normalize('NFD')
    .replace(OPTIONAL_MARKS, '$1')
    .normalize('NFC')
    .replace(VARIANT, (letter) => SAME_LETTER.get(letter)!)
    .replace(HINDI_NASAL, '\u0902')
    .replace(HINDI_NUKTA, '$1')
    .replace(KATAKANA, toHiragana);
}

/** "The", written as part of the word, when two letters or more are left without it. */
const ARTICLE: Record<WordLang, RegExp> = { he: /^ה(?=..)/u, ar: /^ال(?=..)/u };

const withoutArticle = (normal: string, lang: WordLang): string =>
  ARTICLE[lang] ? normal.replace(ARTICLE[lang], '') : normal;

/** Checks the form of the hint alone. */
function checkForm(word: string, lang: WordLang): FormReason | null {
  if (word === '') return 'empty';
  if (/\s/u.test(word)) return 'has-space';
  if (letterCount(word) > (isCjk(lang) ? 8 : 24)) return 'too-long';
  if (/\p{N}/u.test(word)) return 'has-digit';
  if (!WORD.test(word.replace(LAST_GERESH, '$1'))) return 'bad-char';
  if (JOINER.test(word) && !JOINING.test(word)) return 'bad-char';
  return null;
}

/** The first unrevealed card the hint clashes with, and how. */
function checkBoard(
  word: string,
  game: Pick<Game, 'words' | 'revealed'>,
  lang: WordLang,
): { reason: BoardReason; card: number } | null {
  const min = minContained(lang);
  const hint = normalizeWord(word);
  for (let card = 0; card < game.words.length; card++) {
    if (game.revealed[card] !== null) continue;
    const cardWord = normalizeWord(game.words[card]!);
    if (hint === cardWord || withoutArticle(hint, lang) === withoutArticle(cardWord, lang)) {
      return { reason: 'same-as-card', card };
    }
    if (letterCount(cardWord) >= min && hint.includes(cardWord)) {
      return { reason: 'contains-card', card };
    }
    if (letterCount(hint) >= min && cardWord.includes(hint)) {
      return { reason: 'inside-card', card };
    }
  }
  return null;
}

/**
 * The server's hint check (HN-PLAY-5). On success it returns the word to show: NFKC, with
 * outer spaces trimmed and its case kept. `lang` is the room's word-list language.
 */
export function checkHint(
  word: string,
  game: Pick<Game, 'words' | 'revealed'>,
  lang: WordLang,
): HintCheck {
  const shown = word.normalize('NFKC').trim();
  const formReason = checkForm(shown, lang);
  if (formReason) return { ok: false, reason: formReason };
  const clash = checkBoard(shown, game, lang);
  if (clash) return { ok: false, ...clash };
  return { ok: true, word: shown };
}
