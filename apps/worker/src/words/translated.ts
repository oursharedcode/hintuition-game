// SPDX-License-Identifier: AGPL-3.0-only
//
// A word list translated from the English one (D-27). Each entry is `english=word`, so a reviewer
// sees what every word stands for, and the word is in the themes of its English card (D-28).
//
// An entry that names themes, `english@theme+theme=word`, is in those instead: for a word whose
// other meanings differ from the English one's. A local word needs them, because its English is
// not a card; `english@=word` puts it in none.

import { THEMES, type Theme, type WordList } from '@hintuition/shared';
import { WORDS_EN } from './en.ts';
import { split } from './split.ts';
import { THEMES_EN } from './themes.ts';

const ENTRY = /^([a-z-]+)(@[a-z0-9+]*)?=([^=]+)$/;

/** Each English card's themes. */
const CARDS = new Map(WORDS_EN.map((word): [string, Theme[]] => [word, []]));
for (const theme of THEMES) for (const word of THEMES_EN[theme]) CARDS.get(word)?.push(theme);

export interface Entry {
  english: string;
  word: string;
  themes: readonly Theme[];
}

export function readEntries(text: string): Entry[] {
  return split(text).map((entry) => {
    const [, english, tags, word] = ENTRY.exec(entry) ?? [];
    if (!english || !word) throw new Error(`"${entry}" is not english=word`);
    if (tags === undefined) {
      const themes = CARDS.get(english);
      if (!themes) throw new Error(`"${entry}": no such card, so name themes`);
      return { english, word, themes };
    }
    const names = tags.slice(1).split('+').filter(Boolean);
    const themes = THEMES.filter((t) => names.includes(t));
    if (themes.length !== names.length) throw new Error(`"${entry}" names an unknown theme`);
    return { english, word, themes };
  });
}

export function translated(text: string): WordList {
  const entries = readEntries(text);
  const inTheme = (theme: Theme) =>
    entries.filter((e) => e.themes.includes(theme)).map((e) => e.word);
  return {
    words: entries.map((e) => e.word),
    themes: Object.fromEntries(THEMES.map((theme) => [theme, inTheme(theme)])),
  };
}
