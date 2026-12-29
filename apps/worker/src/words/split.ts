// SPDX-License-Identifier: AGPL-3.0-only

/** A word list written as lines of words with spaces between them. */
export const split = (words: string): readonly string[] => words.trim().split(/\s+/);
