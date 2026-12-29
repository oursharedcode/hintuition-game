// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import type { CardKind, Game, Team } from '../rules/types.ts';
import { botData, wordsNear } from './fixture.ts';
import { botGuess, seenByGuesser, type GuesserGame } from './guesser.ts';
import type { GuesserLevel } from './levels.ts';

/** With these numbers a card is opened from 0.4, unless it is 0.2 less close than the last one. */
const LEVEL: GuesserLevel = { tau: 0.4, delta: 0.2, noise: 0, extra: null };

/** The board, and whose each card is. Blue guesses. */
const BOARD: Record<string, CardKind> = {
  apple: 'blue',
  pear: 'blue',
  grape: 'blue',
  plum: 'orange',
  hammer: 'blue',
  saw: 'blue',
  drill: 'neutral',
  cloud: 'orange',
  lake: 'blue',
  river: 'blue',
  stone: 'trap',
};
const CARDS = Object.keys(BOARD);

/** The hints, each with the cards it is close to. */
const DATA = botData({
  ...wordsNear({
    fruit: { apple: 0.6, pear: 0.52, grape: 0.45, plum: 0.3 },
    tool: { hammer: 0.7, saw: 0.6, drill: 0.25 },
    far: { lake: 0.35, cloud: 0.3, river: 0.2 },
    gap: { river: 0.9, stone: 0.42 },
    pair: { apple: 0.55, pear: 0.55 },
    ...Object.fromEntries(CARDS.map((card) => [card, {}])),
  }),
  cards: CARDS,
});

type Entry = GuesserGame['log'][number];

/** A hint of the game so far, with the cards opened under it. */
const turn = (word: string, count: number, opened: string[] = [], team: Team = 'blue'): Entry => ({
  team,
  word,
  count,
  reveals: opened.map((card) => CARDS.indexOf(card)),
});

/** The game after these hints: the last one is the hint the bot is guessing. */
function game(...log: Entry[]): GuesserGame {
  const revealed: (CardKind | null)[] = CARDS.map(() => null);
  for (const entry of log) for (const card of entry.reveals) revealed[card] = BOARD[CARDS[card]!]!;
  return { words: CARDS, revealed, turn: 'blue', phase: 'guess', log };
}

/** The same game, but reading what a Guesser must not know is an error. */
function sealed(g: GuesserGame): GuesserGame {
  const secret = (what: string): PropertyDescriptor => ({
    get() {
      throw new Error(`the bot read ${what}`);
    },
  });
  const log = g.log.map((entry) =>
    Object.defineProperty({ ...entry }, 'intended', secret('a hint')),
  );
  return Object.defineProperty({ ...g, log }, 'map', secret('the map'));
}

/** The bot's move, as the card it opens or "end". Every game here is sealed. */
function move(g: GuesserGame, level: Partial<GuesserLevel> = {}, data = DATA): string {
  const guess = botGuess(sealed(g), data, { ...LEVEL, ...level });
  return guess === null ? 'nothing' : guess.t === 'reveal' ? g.words[guess.card]! : 'end';
}

const ORANGE = turn('far', 1, ['plum'], 'orange');

describe('botGuess: the cards of the hint', () => {
  it('opens the closest card first, however far it is', () => {
    expect(move(game(turn('fruit', 3)))).toBe('apple');
    expect(move(game(turn('far', 2)))).toBe('lake');
  });

  it('goes on to the next closest card, and ends the turn at the number', () => {
    expect(move(game(turn('fruit', 3, ['apple'])))).toBe('pear');
    expect(move(game(turn('fruit', 3, ['apple', 'pear'])))).toBe('grape');
    expect(move(game(turn('fruit', 3, ['apple', 'pear', 'grape'])))).toBe('end');
    expect(move(game(turn('fruit', 1, ['apple'])))).toBe('end');
  });

  it('ends the turn when the next card is less close than τg', () => {
    expect(move(game(turn('fruit', 4, ['apple', 'pear', 'grape'])))).toBe('end');
    expect(move(game(turn('far', 2, ['lake'])))).toBe('end');
    expect(move(game(turn('fruit', 4, ['apple', 'pear', 'grape'])), { tau: 0.25 })).toBe('plum');
  });

  it('ends the turn when the next card is much less close than the last one', () => {
    // stone is close enough to "gap" by itself, but river was far closer.
    expect(move(game(turn('gap', 2, ['river'])))).toBe('end');
    expect(move(game(turn('gap', 2, ['river'])), { delta: 0.6 })).toBe('stone');
  });

  it('opens the first on the board of two equally close cards', () => {
    expect(move(game(turn('pair', 2)))).toBe('apple');
    expect(move(game(turn('pair', 2, ['apple'])))).toBe('pear');
  });

  it('understands a hint as a person typed it', () => {
    expect(move(game(turn('Fruits', 2)))).toBe('apple');
    expect(move(game(turn(' TOOL ', 2, ['hammer'])))).toBe('saw');
  });

  it('opens a card that the data does not have only when no other is left', () => {
    const words = [...CARDS, 'zeppelin'];
    const all = game(turn('far', 2));
    expect(move({ ...all, words, revealed: [...all.revealed, null] })).toBe('lake');
    const last = { ...all, words, revealed: [...CARDS.map((card) => BOARD[card]!), null] };
    expect(move(last)).toBe('zeppelin');
    expect(move({ ...last, log: [turn('far', 2, ['lake'])] })).toBe('end');
  });
});

describe('botGuess: one card more for an earlier hint', () => {
  const hard = { extra: 0.45 };
  // Blue found one of the two cards of "fruit", then the other team played.
  const earlier = [turn('fruit', 2, ['apple', 'drill']), ORANGE];

  it('opens a card of an earlier hint that is not finished, on Hard', () => {
    expect(move(game(...earlier, turn('tool', 1, ['hammer'])), hard)).toBe('pear');
  });

  it('does not on the other levels', () => {
    expect(move(game(...earlier, turn('tool', 1, ['hammer'])))).toBe('end');
  });

  it('does not before the number of the hint is reached', () => {
    expect(move(game(...earlier, turn('tool', 2, ['hammer'])), hard)).toBe('saw');
    expect(move(game(...earlier, turn('far', 2, ['lake'])), hard)).toBe('end');
  });

  it('does not when the card is not close enough to the earlier hint', () => {
    expect(move(game(...earlier, turn('tool', 1, ['hammer'])), { extra: 0.55 })).toBe('end');
  });

  it('does not when the cards of the earlier hints were all found', () => {
    const found = [turn('fruit', 1, ['apple']), ORANGE];
    expect(move(game(...found, turn('tool', 1, ['hammer'])), hard)).toBe('end');
    expect(move(game(turn('tool', 1, ['hammer'])), hard)).toBe('end');
  });

  it('does not follow a hint of the other team', () => {
    const theirs = [turn('fruit', 2, ['plum'], 'orange')];
    expect(move(game(...theirs, turn('tool', 1, ['hammer'])), hard)).toBe('end');
  });

  it('knows that a card found past the number of a hint was for an earlier hint', () => {
    // pear was the one card more of "tool", and the card that "fruit" still had to give.
    const log = [...earlier, turn('tool', 1, ['hammer', 'pear']), ORANGE];
    expect(move(game(...log, turn('gap', 1, ['river'])), { extra: 0.44 })).toBe('end');
    // Had the other team opened pear, "fruit" would still have a card to give: grape, at 0.45.
    const theirs = [turn('fruit', 2, ['apple', 'drill']), turn('far', 1, ['pear'], 'orange')];
    expect(
      move(game(...theirs, turn('tool', 1, ['hammer']), ORANGE, turn('gap', 1, ['river'])), {
        extra: 0.44,
      }),
    ).toBe('grape');
  });

  it('gives such a card to the earlier hint that it fits best', () => {
    const log = [
      turn('fruit', 2, ['apple', 'drill']),
      turn('tool', 2, ['hammer', 'cloud']),
      // saw was found past the number: it fits "tool", so "fruit" still has a card to give.
      turn('gap', 1, ['river', 'saw']),
    ];
    expect(move(game(...log, turn('far', 1, ['lake'])), { extra: 0.44 })).toBe('pear');
  });

  it('gives such a card to an unfinished hint only', () => {
    const log = [
      turn('fruit', 1, ['apple']),
      turn('tool', 2, ['hammer', 'cloud']),
      // pear fits "fruit", whose one card was found, so it counts for "tool".
      turn('gap', 1, ['river', 'pear']),
    ];
    expect(move(game(...log, turn('far', 1, ['lake'])), { extra: 0.44 })).toBe('end');
  });

  it('forgets such a card when no earlier hint was unfinished', () => {
    // pear was a lucky guess after "fruit 1". The card that "tool" still has to give is saw.
    const log = [turn('fruit', 1, ['apple', 'pear']), turn('tool', 2, ['hammer', 'cloud'])];
    expect(move(game(...log, turn('gap', 1, ['river'])), { extra: 0.44 })).toBe('saw');
  });
});

describe('botGuess: a hint the bot does not know', () => {
  it('opens a card for an earlier hint, then ends the turn', () => {
    const earlier = [turn('fruit', 2, ['apple', 'drill']), ORANGE];
    expect(move(game(...earlier, turn('qwerty', 2)))).toBe('pear');
    expect(move(game(...earlier, turn('qwerty', 2, ['pear'])))).toBe('end');
  });

  it('opens any card when there is no earlier hint to go by, the same one each time', () => {
    const first = move(game(turn('qwerty', 2)));
    expect(CARDS).toContain(first);
    expect(move(game(turn('qwerty', 2)))).toBe(first);
    expect(move(game(turn('qwerty', 2, [first])))).toBe('end');
    // All the cards of "fruit" were found, so it is no help.
    const found = [turn('fruit', 1, ['apple']), ORANGE];
    expect(CARDS.filter((card) => card !== 'apple' && card !== 'plum')).toContain(
      move(game(...found, turn('qwerty', 2))),
    );
  });

  it('does not open the same card in every turn', () => {
    const picks = Array.from({ length: 12 }, (_, turns) =>
      move(game(...Array<Entry>(turns).fill(turn('far', 1, [], 'orange')), turn('qwerty', 1))),
    );
    expect(new Set(picks).size).toBeGreaterThan(3);
  });

  it('counts a card found under such a hint for the earlier hint that it fits', () => {
    const log = [turn('fruit', 2, ['apple', 'drill']), turn('qwerty', 1, ['pear']), ORANGE];
    expect(move(game(...log, turn('tool', 1, ['hammer'])), { extra: 0.44 })).toBe('end');
  });
});

describe('botGuess: Easy misjudges', () => {
  const quiet = (turns: number): Entry[] => Array<Entry>(turns).fill(turn('far', 1, [], 'orange'));
  // Never too far: the bot opens its best card, whatever it takes that to be.
  const easy = { noise: 1, tau: -100, delta: 100 };

  it('opens another card than the closest one, now and then', () => {
    const picks = Array.from({ length: 20 }, (_, turns) =>
      move(game(...quiet(turns), turn('fruit', 3)), easy),
    );
    expect(new Set(picks).size).toBeGreaterThan(3);
    expect(picks.map((_, turns) => move(game(...quiet(turns), turn('fruit', 3))))).toEqual(
      Array(20).fill('apple'),
    );
  });

  it('misjudges a card in the same way through the whole turn', () => {
    for (let turns = 0; turns < 20; turns++) {
      const pick = move(game(...quiet(turns), turn('fruit', 3)), easy);
      expect(move(game(...quiet(turns), turn('fruit', 3)), easy)).toBe(pick);
      // Another card was opened first: the bot still takes the same card for the best.
      const other = CARDS.find((card) => card !== pick)!;
      expect(move(game(...quiet(turns), turn('fruit', 3, [other])), easy)).toBe(pick);
    }
  });

  it('holds what it takes a card to be against τg and δ', () => {
    const level = { noise: 0.3 };
    const moves = Array.from({ length: 30 }, (_, turns) =>
      move(game(...quiet(turns), turn('fruit', 3, ['apple'])), level),
    );
    // Without mistakes this is always pear. With them it is now another card, now the end.
    expect(moves).toContain('pear');
    expect(moves).toContain('end');
    expect(new Set(moves).size).toBeGreaterThan(2);
  });
});

describe('botGuess: what it may know, and when it moves', () => {
  it('reads neither the map nor the cards that a Hinter meant', () => {
    const full = sealed(game(turn('fruit', 2))) as GuesserGame & Game;
    expect(() => full.map).toThrow('the bot read the map');
    expect(() => full.log[0]!.intended).toThrow('the bot read a hint');
  });

  it('is given a game with neither of them in it', () => {
    const shown = game(turn('fruit', 2, ['apple']));
    const secret = {
      map: CARDS.map((card) => BOARD[card]!),
      starting: 'blue',
      revealsLeft: 2,
      suggestions: {},
      hint: { word: 'fruit', count: 2, seatId: 's1' },
    } as const;
    const full: Game = {
      ...(shown as Game),
      ...secret,
      log: shown.log.map((entry) => ({ ...entry, reveals: [...entry.reveals], intended: [0, 1] })),
    };
    // Exactly the fields a Guesser may know: `toStrictEqual` fails on one more.
    expect(seenByGuesser(full)).toStrictEqual(shown);
  });

  it('makes no move when it is not time to guess', () => {
    const g = game(turn('fruit', 2));
    expect(move({ ...g, phase: 'hint' })).toBe('nothing');
    expect(move({ ...g, phase: 'over' })).toBe('nothing');
    expect(move(game())).toBe('nothing');
    expect(move({ ...g, revealed: CARDS.map((card) => BOARD[card]!) })).toBe('nothing');
  });

  it('leaves the game as it was', () => {
    const g = game(turn('fruit', 2, ['apple', 'drill']), ORANGE, turn('tool', 1, ['hammer']));
    const before = JSON.parse(JSON.stringify(g));
    botGuess(g, DATA, { ...LEVEL, extra: 0.45 });
    expect(g).toEqual(before);
  });
});
