// SPDX-License-Identifier: AGPL-3.0-only
//
// What a review sheet says (T-7.7, D-14): one PDF for each word language but English, for a native
// speaker to check. Three parts: how to do it, the words beside their English, and the interface
// texts beside theirs. A language whose bots have their words gets a fourth: hints of the bots
// (T-7.3). Nobody has to type in the PDF: every row has a number, and the reviewer sends back
// numbers and better words. All of it is read from the game's own files, so a sheet made again
// always shows what the game shows now. This file writes each sheet as a web page, and `make.ts`
// prints it.

import { readFileSync } from 'node:fs';
import { langTag, letterCount, UI_LANGS, WORD_LANGS, type WordLang } from '@hintuition/shared';
import { wordList } from '../../../apps/worker/src/words/index.ts';
import { readEntries } from '../../../apps/worker/src/words/translated.ts';
import {
  botLangs,
  readBotData,
  sidesAt,
  simulate,
  type Sample,
  type SimLang,
} from '../../sim/src/sim.ts';

const WORDS_DIR = new URL('../../../apps/worker/src/words/', import.meta.url);
const TEXTS_DIR = new URL('../../../apps/client/src/i18n/', import.meta.url);

/** The languages that get a sheet. */
export const REVIEW_LANGS: readonly WordLang[] = WORD_LANGS.filter((lang) => lang !== 'en');

/** The languages written from right to left (HN-I18N-3): their columns run that way too. */
const RTL: readonly string[] = ['he', 'fa', 'ar'];

/** A language's name in English, for the file name and the instructions. */
export function englishName(lang: WordLang): string {
  // By its web tag Cantonese would be "Traditional Chinese (Hong Kong)".
  const tag = lang === 'yue' ? lang : langTag(lang);
  return new Intl.DisplayNames(['en'], { type: 'language' }).of(tag) ?? lang;
}

/** Each word of a list with the English it stands for, which the list itself does not keep. */
export function wordRows(lang: WordLang): { english: string; word: string }[] {
  const source = readFileSync(new URL(`${lang}.ts`, WORDS_DIR), 'utf8');
  const text = /translated\(`([^`]*)`\)/.exec(source)?.[1];
  if (!text) throw new Error(`${lang}.ts has no translated list`);
  return readEntries(text).map(({ english, word }) => ({ english, word }));
}

type Texts = { [key: string]: string | Texts };

/** An interface language's texts, by their path in its file: `lobby.team.blue`. */
export function textsOf(code: string): Map<string, string> {
  const flat = (texts: Texts, path: string): [string, string][] =>
    Object.entries(texts).flatMap(([key, value]) =>
      typeof value === 'string'
        ? [[path + key, value] as [string, string]]
        : flat(value, `${path}${key}.`),
    );
  return new Map(flat(JSON.parse(readFileSync(new URL(`${code}.json`, TEXTS_DIR), 'utf8')), ''));
}

export interface TextRow {
  key: string;
  english: string;
  /** One for each interface language of the list: two for Spanish. */
  local: string[];
}

/** The interface languages that share a word list. */
export const uiLangsOf = (lang: WordLang) => UI_LANGS.filter((l) => l.words === lang);

/** A text's path without its way of counting: `game.left` for `game.left_few`. */
export const withoutCount = (key: string): string =>
  key.replace(/_(zero|one|two|few|many|other)$/, '');

export function textRows(lang: WordLang): TextRow[] {
  const en = textsOf('en');
  const locales = uiLangsOf(lang).map((l) => textsOf(l.code));
  const keys = new Set(locales.flatMap((texts) => [...texts.keys()]));
  return [...keys].map((key) => {
    // A language may count where English does not, or in more ways ("few", "many").
    const english =
      en.get(key) ?? en.get(`${withoutCount(key)}_other`) ?? en.get(withoutCount(key));
    if (english === undefined) throw new Error(`${lang}: "${key}" has no English text`);
    return { key, english, local: locales.map((texts) => texts.get(key) ?? '') };
  });
}

/** How many hints of the bots a reviewer rates (BOTS §6). */
const HINTS = 30;
const hints = new Map<WordLang, Sample[]>();

/**
 * Hints that a language's bots gave in games against each other, for the reviewer to rate (T-7.3).
 * None for a language whose bots have no words yet. They are the ones that
 * `npm run bot:sim -- --lang ru --level normal --games 100 --board 4x5 --seed 1 --samples 30` prints.
 */
export function hintRows(lang: WordLang): Sample[] {
  if (!hints.has(lang)) {
    const played = botLangs().some((code) => code === lang)
      ? simulate({
          lang: lang as SimLang,
          data: readBotData(lang as SimLang),
          sides: sidesAt('normal'),
          board: '4x5',
          themes: [],
          difficulty: 'normal',
          games: 100,
          seed: 1,
          samples: HINTS,
        })
      : null;
    hints.set(lang, played?.samples ?? []);
  }
  return hints.get(lang)!;
}

const escape = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A text in its own language, which picks the right letters (Chinese and Japanese share codes). */
const cell = (value: string, lang: string, extra = ''): string =>
  `<td lang="${lang}" dir="${RTL.includes(lang) ? 'rtl' : 'ltr'}">${escape(value)}${extra}</td>`;

const table = (id: string, lang: WordLang, heads: string[], rows: string[]): string =>
  `<table id="${id}" dir="${RTL.includes(lang) ? 'rtl' : 'ltr'}">
<thead><tr>${heads.map((head) => `<th dir="ltr">${escape(head)}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((row) => `<tr>${row}</tr>`).join('\n')}
</tbody></table>`;

/** The number a reviewer names a row by: `17` for a word, `T17` for a text, `B17` for a hint. */
const number = (value: string): string => `<th scope="row">${value}</th>`;

const list = (tag: 'ol' | 'ul', items: string[]): string =>
  `<${tag}>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</${tag}>`;

// The page is A5, so that its letters are large enough on a phone. The words run in two columns, or
// there would be nearly thirty pages of them. Colours: D-2.
const STYLE = `
  body { margin: 0; color: #1F2937; font: 11pt/1.35 'Segoe UI', system-ui, sans-serif; }
  h1 { margin: 0 0 6pt; font-size: 18pt; line-height: 1.2; }
  h2 { margin: 11pt 0 5pt; font-size: 13pt; color: #2563EB; break-after: avoid; }
  h2.part { break-before: page; margin-top: 0; }
  p { margin: 0 0 6pt; }
  ol, ul { margin: 0 0 6pt; padding-left: 18pt; }
  li { margin-bottom: 3pt; }
  table { width: 100%; border-collapse: collapse; }
  thead th { background: #2563EB; color: #FFFFFF; font-weight: 600; }
  th, td { padding: 3pt 4pt; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  [dir='rtl'] :is(th, td) { text-align: right; }
  tbody th { width: 1%; white-space: nowrap; color: #2563EB; font-weight: 600; }
  tbody tr { break-inside: avoid; border-bottom: 0.5pt solid #1F293740; }
  .columns { columns: 2; column-gap: 4mm; }
  #words { font-size: 10.5pt; }
  #words :is(th, td) { padding-inline: 3pt; }
  #words td:last-child { white-space: nowrap; }
  #texts, #hints { font-size: 9.5pt; line-height: 1.25; }
  #hints td:nth-child(2) { white-space: nowrap; font-weight: 600; }
  /* A card it was meant for is never cut in two. */
  #hints td:nth-child(3) { overflow-wrap: normal; }
  small { display: block; font-size: 6.5pt; color: #1F2937B3; }
`;

/** A language's sheet as a web page. */
export function reviewPage(lang: WordLang): string {
  const name = englishName(lang);
  const uiLangs = uiLangsOf(lang);
  const words = wordRows(lang);
  const texts = textRows(lang);
  const botHints = hintRows(lang);
  const lengths = wordList(lang).words.map(letterCount);
  const title = `Hintuition: ${name} review`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${STYLE}</style></head>
<body>
<h1>${title}</h1>
<p>Hintuition is a word party game: two teams, a grid of word cards, and hints of one word. Its ${name} words and texts were translated with the help of AI, and no ${name} speaker has checked them yet. Thank you for doing it!</p>
<h2>What to do</h2>
${list('ol', [
  `Read the list of words. Each of the ${words.length} is one card of the game, with the English beside it.`,
  'If a word is good, skip it.',
  'If a word is wrong, odd, rude or little known, write down its number and a better word. If you know no better one, say what is wrong: “17: rude”.',
  'An English word with two meanings may be translated by either of them.',
  'Send your notes back in a message. If you stop partway, add the last number you checked.',
])}
<p>You can also print the pages, correct them by hand, and send back photos.</p>
<h2>A better word for a card</h2>
${list('ul', [
  'It is a single word, with no spaces.',
  `It has ${Math.min(...lengths)} to ${Math.max(...lengths)} characters, so that it fits a card on a phone.`,
  'Most people know it, and can picture it.',
  'It is not in the list yet, and it is not a part of another word in the list.',
])}
<h2>If you have more time (optional)</h2>
<p>After the words come the buttons and messages of the game, numbered from T1. Check them in the same way. Leave codes such as {{name}} as they are: the game puts a name or a number there. The small print only says where in the game a text belongs.</p>
${
  botHints.length > 0
    ? `<p>Last come ${botHints.length} hints that the computer players of the game gave, numbered from B1. A hint is one word and a number: how many cards it is meant for. Beside it are those cards, and the other cards that lay on the table. Say if a hint is good, weak or wrong for its cards: “B7: wrong”.</p>`
    : ''
}
<h2 class="part">Words</h2>
<div class="columns" dir="${RTL.includes(lang) ? 'rtl' : 'ltr'}">
${table(
  'words',
  lang,
  ['No.', 'English', name],
  words.map(
    ({ english, word }, i) =>
      `${number(`${i + 1}`)}${cell(english, 'en')}${cell(word, langTag(lang))}`,
  ),
)}
</div>
<h2 class="part">Buttons and messages (optional)</h2>
${table(
  'texts',
  lang,
  ['No.', 'English', ...(uiLangs.length > 1 ? uiLangs.map((l) => l.name) : [name])],
  texts.map(
    ({ key, english, local }, i) =>
      number(`T${i + 1}`) +
      cell(english, 'en', `<small>${escape(key)}</small>`) +
      local.map((value, j) => cell(value, langTag(uiLangs[j]!.code))).join(''),
  ),
)}
${
  botHints.length > 0
    ? `<h2 class="part">Hints of the computer players (optional)</h2>
${table(
  'hints',
  lang,
  ['No.', 'Hint', 'Meant for', 'Other cards on the table'],
  botHints.map((hint, i) => {
    const others = [...hint.own, ...hint.other, ...hint.neutral, ...hint.trap];
    return (
      number(`B${i + 1}`) +
      cell(`${hint.word} ${hint.count}`, langTag(lang)) +
      cell(hint.meant.join(', '), langTag(lang)) +
      cell(others.filter((card) => !hint.meant.includes(card)).join(', '), langTag(lang))
    );
  }),
)}`
    : ''
}
</body></html>
`;
}
