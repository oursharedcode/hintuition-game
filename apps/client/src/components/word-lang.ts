// SPDX-License-Identifier: AGPL-3.0-only
//
// The language of the room's words, as a `lang` attribute, for whatever shows one inside a game
// (HN-I18N-3). It is not the page's language: a Chinese and a Japanese word can be the same
// character and still want different letter shapes.

import { createContext, useContext } from 'react';

export const WordLangContext = createContext<string | undefined>(undefined);

export const useWordLang = (): string | undefined => useContext(WordLangContext);
