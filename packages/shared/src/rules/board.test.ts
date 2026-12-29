// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { dealBoard, type Board, type Deal } from './board.ts';
import { createRng, shuffle } from './rng.ts';
import {
  BOARD_LAYOUTS,
  THEMES,
  type BoardSize,
  type CardKind,
  type Level,
  type Theme,
  type WordList,
} from './types.ts';

const SIZES = Object.keys(BOARD_LAYOUTS) as BoardSize[];
const LEVELS: Level[] = ['easy', 'normal', 'hard'];

/** A plain list: words in no theme. */
const plain = (n: number): WordList => ({
  words: Array.from({ length: n }, (_, i) => `w${i + 1}`),
  themes: {},
});

/** Each theme has `size` words that carry its name, and `rest` more words have no theme. */
function themed(size: number, rest = 0): WordList {
  const themes = Object.fromEntries(
    THEMES.map((theme) => [theme, Array.from({ length: size }, (_, i) => `${theme}-${i}`)]),
  ) as Record<Theme, string[]>;
  return { words: [...Object.values(themes).flat(), ...plain(rest).words], themes };
}
const themeOf = (word: string) => word.replace(/-\d+$/, '');

const deal = (patch: Partial<Deal> = {}): Deal => ({
  board: '4x5',
  themes: [],
  difficulty: 'normal',
  ...patch,
});
const PAIR: Deal['themes'] = ['animals', 'plants'];
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => createRng(seed));

const count = (map: CardKind[], k: CardKind) => map.filter((x) => x === k).length;
const otherOf = (b: Board) => (b.starting === 'blue' ? 'orange' : 'blue');

/** How many of the cards of these kinds come from each theme, the most first. */
function shares(b: Board, ...kinds: CardKind[]): [string, number][] {
  const found = new Map<string, number>();
  b.words.forEach((word, i) => {
    if (kinds.includes(b.map[i]!)) found.set(themeOf(word), (found.get(themeOf(word)) ?? 0) + 1);
  });
  return [...found].sort((x, y) => y[1] - x[1]);
}
const sizes = (entries: [string, number][]) => entries.map(([, n]) => n);

describe('createRng', () => {
  it('repeats for the same seed and differs across seeds', () => {
    const a = createRng(7);
    const b = createRng(7);
    const seq = (r: () => number) => Array.from({ length: 5 }, r);
    expect(seq(a)).toEqual(seq(b));
    expect(seq(createRng(8))).not.toEqual(seq(createRng(7)));
  });

  it('stays in [0, 1)', () => {
    const r = createRng(1);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('shuffle', () => {
  it('keeps the same items and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, createRng(3));
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(input);
  });
});

describe('dealBoard', () => {
  const everyDeal = SIZES.flatMap((board) =>
    LEVELS.flatMap((difficulty) =>
      ([[], PAIR] as Deal['themes'][]).map((themes) => ({ board, difficulty, themes })),
    ),
  );

  it.each(everyDeal)('$board $difficulty $themes has the right counts', (d) => {
    const l = BOARD_LAYOUTS[d.board];
    for (const rng of seeds(50)) {
      const { board } = dealBoard(d, themed(20, 30), [], rng);
      expect(board.words).toHaveLength(l.cols * l.rows);
      expect(board.map).toHaveLength(l.cols * l.rows);
      expect(new Set(board.words).size).toBe(board.words.length);
      expect(count(board.map, board.starting)).toBe(l.starting);
      expect(count(board.map, otherOf(board))).toBe(l.other);
      expect(count(board.map, 'neutral')).toBe(l.neutral);
      expect(count(board.map, 'trap')).toBe(1);
    }
  });

  it('picks both starting teams across seeds', () => {
    const starts = new Set(
      seeds(50).map((r) => dealBoard(deal(), plain(40), [], r).board.starting),
    );
    expect(starts).toEqual(new Set(['blue', 'orange']));
  });

  it('is repeatable for the same seed', () => {
    const once = () => dealBoard(deal({ board: '5x5' }), themed(9), [], createRng(99));
    expect(once()).toEqual(once());
  });

  it('ignores duplicate words in the list', () => {
    const { words } = plain(40);
    const list = { words: [...words, ...words], themes: {} };
    expect(new Set(dealBoard(deal(), list, [], createRng(1)).board.words).size).toBe(20);
  });

  it('throws when the list is too small', () => {
    expect(() => dealBoard(deal(), plain(19), [], createRng(1))).toThrow(/too small/);
    const same = { words: Array<string>(30).fill('same'), themes: {} };
    expect(() => dealBoard(deal(), same, [], createRng(1))).toThrow(/too small/);
  });
});

describe('words that were used before (HN-PLAY-6)', () => {
  const { words } = plain(50);

  it('are not dealt while a board’s worth of others is left', () => {
    const { board, usedWords } = dealBoard(deal(), plain(30), words.slice(0, 8), createRng(1));
    expect(board.words.some((w) => words.slice(0, 8).includes(w))).toBe(false);
    expect(usedWords).toEqual([...words.slice(0, 8), ...board.words]);
  });

  it('from another language are ignored', () => {
    const { board } = dealBoard(deal(), plain(20), ['de-1', 'de-2'], createRng(1));
    expect([...board.words].sort()).toEqual([...plain(20).words].sort());
  });

  it('come back when the list runs out: every leftover word first, and off the last board', () => {
    const used = words.slice(0, 45); // the last board is w26..w45
    const { board, usedWords } = dealBoard(deal(), plain(50), used, createRng(2));
    expect(board.words).toEqual(expect.arrayContaining(['w46', 'w47', 'w48', 'w49', 'w50']));
    const refill = board.words.filter((w) => used.includes(w));
    expect(refill).toHaveLength(15);
    expect(refill.every((w) => Number(w.slice(1)) <= 25)).toBe(true);
    expect(usedWords).toEqual(board.words);
  });

  it('come from the last board only when the list is too short to avoid it', () => {
    const used = words.slice(0, 24); // the last board is w5..w24; only w1..w4 are older
    const { board } = dealBoard(deal(), plain(26), used, createRng(3));
    expect(board.words).toEqual(expect.arrayContaining(['w25', 'w26', 'w1', 'w2', 'w3', 'w4']));
  });

  it('come back theme by theme: the theme with words left keeps its record', () => {
    const list = themed(30);
    const animals = list.themes.animals!.slice(0, 25);
    const plants = list.themes.plants!.slice(0, 10);
    const { board, usedWords } = dealBoard(
      deal({ themes: PAIR }),
      list,
      [...animals, ...plants],
      createRng(4),
    );
    expect(board.words).toEqual(expect.arrayContaining(list.themes.animals!.slice(25)));
    expect(board.words.some((w) => plants.includes(w))).toBe(false);
    expect(usedWords).toEqual([...plants, ...board.words]);
  });

  it('never tell whose card they are', () => {
    // Three new words and seven old ones from each theme: the old ones fall on every side alike.
    const list = themed(13);
    const used = PAIR.flatMap((theme) => list.themes[theme]!.slice(0, 10));
    for (const difficulty of LEVELS) {
      let old = 0;
      let oldAndStarting = 0;
      for (const rng of seeds(400)) {
        const { board } = dealBoard(deal({ themes: PAIR, difficulty }), list, used, rng);
        board.words.forEach((word, i) => {
          if (!used.includes(word)) return;
          old++;
          if (board.map[i] === board.starting) oldAndStarting++;
        });
      }
      expect(old).toBe(400 * 14);
      expect(oldAndStarting / old).toBeCloseTo(8 / 20, 1);
    }
  });
});

describe('themes (HN-PLAY-9)', () => {
  it('two themes fill half the board each, at every difficulty', () => {
    for (const board of SIZES) {
      for (const difficulty of LEVELS) {
        for (const rng of seeds(30)) {
          const b = dealBoard({ board, difficulty, themes: PAIR }, themed(20, 30), [], rng).board;
          const all = shares(b, 'blue', 'orange', 'neutral', 'trap');
          expect(all.map(([theme]) => theme).sort()).toEqual(['animals', 'plants']);
          expect(sizes(all)).toEqual(board === '4x5' ? [10, 10] : [13, 12]);
        }
      }
    }
  });

  it('no themes deals from the whole list, words without a theme too', () => {
    const seen = new Set(
      seeds(60).flatMap((rng) => dealBoard(deal(), themed(5, 20), [], rng).board.words),
    );
    expect(seen.size).toBe(THEMES.length * 5 + 20);
  });

  it('a theme with too few words is filled up from the rest of the list', () => {
    const list = { words: themed(20).words, themes: { animals: ['animals-0', 'animals-1'] } };
    const { board } = dealBoard(deal({ themes: PAIR }), list, [], createRng(1));
    expect(new Set(board.words).size).toBe(20);
    expect(board.words).toEqual(expect.arrayContaining(['animals-0', 'animals-1']));
  });

  it('a list without themes still deals a full board at every difficulty', () => {
    for (const difficulty of LEVELS) {
      const { board } = dealBoard(deal({ difficulty }), plain(30), [], createRng(1));
      expect(new Set(board.words).size).toBe(20);
    }
  });
});

describe('difficulty (HN-PLAY-10)', () => {
  const boards = (patch: Partial<Deal>) =>
    seeds(200).map((rng) => dealBoard(deal(patch), themed(20, 30), [], rng).board);

  it('easy with two themes: each team leans to its own, but never holds all of it', () => {
    for (const [board, starting, other, nobodys] of [
      ['4x5', [6, 2], [6, 1], [3, 2]],
      ['5x5', [7, 2], [6, 2], [4, 4]],
    ] as const) {
      for (const b of boards({ board, themes: PAIR, difficulty: 'easy' })) {
        const own = shares(b, b.starting);
        const theirs = shares(b, otherOf(b));
        expect(sizes(own)).toEqual(starting);
        expect(sizes(theirs)).toEqual(other);
        expect(own[0]![0]).not.toBe(theirs[0]![0]);
        expect(sizes(shares(b, 'neutral', 'trap'))).toEqual(nobodys);
      }
    }
  });

  it('easy with the whole list: each team has a group of four and one of three, all different', () => {
    for (const b of boards({ difficulty: 'easy' })) {
      const own = shares(b, b.starting).filter(([theme]) => theme !== 'w');
      const theirs = shares(b, otherOf(b)).filter(([theme]) => theme !== 'w');
      expect(own[0]![1]).toBeGreaterThanOrEqual(4);
      expect(own[1]![1]).toBeGreaterThanOrEqual(3);
      expect(sizes(theirs)).toEqual([4, 3]);
      const groups = [own[0]!, own[1]!, ...theirs].map(([theme]) => theme);
      expect(new Set(groups).size).toBe(4);
    }
  });

  it('hard with two themes: both are split evenly between the teams', () => {
    for (const b of boards({ themes: PAIR, difficulty: 'hard' })) {
      expect(sizes(shares(b, b.starting))).toEqual([4, 4]);
      expect(sizes(shares(b, otherOf(b)))).toEqual([4, 3]);
      expect(sizes(shares(b, 'neutral', 'trap'))).toEqual([3, 2]);
    }
  });

  it('hard with the whole list: five themes, each on both teams and off them', () => {
    for (const board of SIZES) {
      for (const b of boards({ board, difficulty: 'hard' })) {
        expect(shares(b, 'blue', 'orange', 'neutral', 'trap')).toHaveLength(5);
        for (const kinds of [['blue'], ['orange'], ['neutral', 'trap']] as CardKind[][]) {
          const split = sizes(shares(b, ...kinds));
          expect(split).toHaveLength(5);
          expect(split[0]! - split[4]!).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('normal leaves the split to chance', () => {
    const splits = boards({ themes: PAIR }).map((b) => String(sizes(shares(b, b.starting))));
    expect(new Set(splits).size).toBeGreaterThan(2);
  });

  it('puts the trap in either theme', () => {
    for (const difficulty of LEVELS) {
      const traps = boards({ themes: PAIR, difficulty }).map((b) => shares(b, 'trap')[0]![0]);
      expect(new Set(traps)).toEqual(new Set(PAIR));
    }
  });

  it('picks other themes when one has too few unused words', () => {
    const list = themed(20);
    const used = THEMES.slice(0, 9).flatMap((theme) => list.themes[theme]!.slice(0, 17));
    for (const rng of seeds(30)) {
      const { board } = dealBoard(deal({ difficulty: 'hard' }), list, used, rng);
      expect(new Set(board.words.map(themeOf))).toEqual(new Set(THEMES.slice(9)));
    }
  });
});
