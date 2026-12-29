// SPDX-License-Identifier: AGPL-3.0-only
//
// Dealing a board: which words are on it, and whose each one is (HN-PLAY-1, -2, -6, -9, -10).

import { shuffle, type Rng } from './rng.ts';
import {
  BOARD_LAYOUTS,
  TEAMS,
  THEMES,
  type CardKind,
  type Settings,
  type Team,
  type Theme,
  type WordList,
} from './types.ts';

export interface Board {
  words: string[];
  map: CardKind[];
  starting: Team;
}

/** The settings a board is dealt by. */
export type Deal = Pick<Settings, 'board' | 'themes' | 'difficulty'>;

/** Where a card's word comes from: a theme, or null for the whole list. */
type Source = Theme | null;

/** On Hard, a board of the whole list is made of this many themes. */
const HARD_THEMES = 5;
/** On Easy, each team gets a group of four and a group of three from themes of its own. */
const EASY_GROUPS = [4, 3] as const;
/**
 * On Easy, a team's share of its own theme on a board of two: six cards of eight. Chance alone
 * gives about five, so a smaller share would make Easy no easier than Normal. All eight would let
 * one hint, the theme's name, win the game.
 */
const EASY_SHARE = 3 / 4;

const repeat = <T>(count: number, item: T): T[] => Array<T>(count).fill(item);

/**
 * Deals a board. The starting team is random and holds one more card than the other team.
 *
 * `usedWords` is every word the room has used, in order, so its tail is the previous board. A
 * word is not dealt again until its theme, or the whole list, has too few unused words left. Then
 * the board takes every leftover word and fills up from used ones, keeping off the previous board
 * where it can, and that theme or list starts again in the returned record. Words in `usedWords`
 * from another language's list are ignored.
 */
export function dealBoard(
  deal: Deal,
  list: WordList,
  usedWords: readonly string[],
  rng: Rng,
): { board: Board; usedWords: string[] } {
  const layout = BOARD_LAYOUTS[deal.board];
  const total = layout.cols * layout.rows;
  const words = [...new Set(list.words)];
  if (words.length < total) {
    throw new Error(`Word list too small: need ${total} distinct words, got ${words.length}`);
  }
  const used = new Set(usedWords);
  const previous = new Set(usedWords.slice(-total));

  const starting = TEAMS[rng() < 0.5 ? 0 : 1]!;
  const other: Team = starting === 'blue' ? 'orange' : 'blue';
  const nobodys: CardKind[] = [
    ...repeat(layout.neutral, 'neutral' as const),
    ...repeat(layout.trap, 'trap' as const),
  ];
  const kinds: CardKind[] = [
    ...repeat(layout.starting, starting),
    ...repeat(layout.other, other),
    ...shuffle(nobodys, rng),
  ];

  /** Random themes for a board of the whole list; those with enough unused words come first. */
  const pickThemes = (count: number): Theme[] => {
    const short = (theme: Theme) =>
      (list.themes[theme] ?? []).filter((w) => !used.has(w)).length < total / HARD_THEMES;
    return shuffle(THEMES, rng)
      .sort((a, b) => Number(short(a)) - Number(short(b)))
      .slice(0, count);
  };
  const sources = sourcesFor(deal, pickThemes, rng);

  const taken = new Set<string>();
  const startAgain = new Set<string>();
  const piles = new Map<Source, string[]>();
  // Themes first: the whole list has plenty left to give after them.
  for (const source of [...new Set(sources)].sort((a, b) => Number(!a) - Number(!b))) {
    const from = new Set(source ? list.themes[source] : words);
    const rank = (word: string) =>
      (from.has(word) ? 0 : 3) + (previous.has(word) ? 2 : used.has(word) ? 1 : 0);
    const free = words.filter((w) => !taken.has(w));
    const pile = shuffle(free, rng)
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, sources.filter((s) => s === source).length);
    for (const word of pile) taken.add(word);
    if (pile.some((w) => used.has(w))) for (const word of from) startAgain.add(word);
    // Mixed again, or a word seen in an earlier game would tell whose card it is.
    piles.set(source, shuffle(pile, rng));
  }

  // On Normal, chance alone decides whose each word is.
  const owners = deal.difficulty === 'normal' ? shuffle(kinds, rng) : kinds;
  const cards = shuffle(
    sources.map((source, i) => ({ word: piles.get(source)!.pop()!, kind: owners[i]! })),
    rng,
  );
  const board: Board = { words: cards.map((c) => c.word), map: cards.map((c) => c.kind), starting };
  const record = usedWords.filter((w) => !startAgain.has(w) && !taken.has(w));
  return { board, usedWords: [...record, ...board.words] };
}

/**
 * Where each card's word comes from (HN-PLAY-9, -10): the starting team's cards, then the other
 * team's, then the neutral cards and the trap.
 */
function sourcesFor(deal: Deal, pickThemes: (count: number) => Theme[], rng: Rng): Source[] {
  const layout = BOARD_LAYOUTS[deal.board];
  const { starting, other } = layout;
  const total = layout.cols * layout.rows;
  const nobodys = total - starting - other;
  const pair = shuffle<Theme>(deal.themes, rng);

  if (deal.difficulty === 'easy' && pair.length > 0) {
    // Each team leans to a theme of its own, and the two themes fill half the board each.
    const [first, second] = pair as [Theme, Theme];
    const lean = Math.ceil(starting * EASY_SHARE);
    const otherLean = Math.ceil(other * EASY_SHARE);
    const loose = Math.ceil(total / 2) - lean - (other - otherLean);
    return [
      ...repeat(lean, first),
      ...repeat(starting - lean, second),
      ...repeat(otherLean, second),
      ...repeat(other - otherLean, first),
      ...repeat(loose, first),
      ...repeat(nobodys - loose, second),
    ];
  }
  if (deal.difficulty === 'easy') {
    const own = pickThemes(2 * EASY_GROUPS.length);
    return [starting, other, nobodys].flatMap((count, side) => {
      const groups = side < 2 ? EASY_GROUPS : [];
      const grouped = groups.flatMap((size, i) => repeat<Source>(size, own[2 * side + i]!));
      return [...grouped, ...repeat<Source>(count - grouped.length, null)];
    });
  }
  if (deal.difficulty === 'normal' && pair.length === 0) return repeat<Source>(total, null);
  // Round the themes in turn, so that each side gets an even share of every theme.
  const themes = pair.length > 0 ? pair : pickThemes(HARD_THEMES);
  return Array.from({ length: total }, (_, i) => themes[i % themes.length]!);
}
