// SPDX-License-Identifier: AGPL-3.0-only
//
// Names, words and addresses inside a sentence that runs the other way (HN-I18N-3): a Hebrew word
// in an English page, or a room code in an Arabic one. Without a wall around it, such a value
// pulls the number or the brackets beside it to its other side.

const RTL_LETTER = /[\p{Script=Hebrew}\p{Script=Arabic}]/u;
const LTR_LETTER = /(?![\p{Script=Hebrew}\p{Script=Arabic}])\p{L}/u;

/** Unicode's invisible "first strong isolate" and its end: the text form of `<bdi>`. */
const OPEN = '\u2068';
const CLOSE = '\u2069';

/** `value` as it goes into a text of direction `page`: walled off only when it needs to be. */
export function isolate(value: string, page: 'ltr' | 'rtl'): string {
  const other = page === 'ltr' ? RTL_LETTER : LTR_LETTER;
  return other.test(value) ? OPEN + value + CLOSE : value;
}

/** What stands between the items of a list, where it is not a comma and a space. */
const SEPARATOR: Record<string, string> = { ja: '、', zh: '、', yue: '、', ar: '، ', fa: '، ' };

export const listSeparator = (code: string): string => SEPARATOR[code] ?? ', ';
