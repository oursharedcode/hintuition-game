// SPDX-License-Identifier: AGPL-3.0-only

import { describe, expect, it } from 'vitest';
import type { CardKind, GameView } from '@hintuition/shared';
import { cueOf, wonNow } from './festive.ts';

type Reveals = Pick<GameView, 'revealed' | 'log'>;

const KINDS: CardKind[] = ['blue', 'orange', 'neutral', 'trap', 'blue', 'orange'];

/** A game of six cards, `cards` revealed in that order by `team`'s turn, each turn a log entry. */
function game(...turns: { team: 'blue' | 'orange'; reveals: number[] }[]): Reveals {
  const revealed: (CardKind | null)[] = KINDS.map(() => null);
  for (const turn of turns) for (const card of turn.reveals) revealed[card] = KINDS[card] ?? null;
  return {
    revealed,
    log: turns.map((turn) => ({ team: turn.team, word: 'sea', count: 2, reveals: turn.reveals })),
  };
}

describe('cueOf (D-29)', () => {
  it('is Santa when Blue reveals a card of its own, the reindeer when Orange does', () => {
    expect(cueOf(game({ team: 'blue', reveals: [] }), game({ team: 'blue', reveals: [0] }))).toBe(
      'santa',
    );
    const blueDone = { team: 'blue' as const, reveals: [0] };
    expect(cueOf(game(blueDone), game(blueDone, { team: 'orange', reveals: [1] }))).toBe(
      'reindeer',
    );
  });

  it('is the whistle for a neutral card, the trap, or the other team’s card', () => {
    const start = game({ team: 'blue', reveals: [] });
    expect(cueOf(start, game({ team: 'blue', reveals: [2] }))).toBe('whistle');
    expect(cueOf(start, game({ team: 'blue', reveals: [3] }))).toBe('whistle');
    expect(cueOf(start, game({ team: 'blue', reveals: [1] }))).toBe('whistle');
    expect(cueOf(start, game({ team: 'orange', reveals: [0] }))).toBe('whistle');
  });

  it('is nothing when no card was revealed, on the first view, or for a new game', () => {
    const one = game({ team: 'blue', reveals: [0] });
    expect(cueOf(one, one)).toBeNull();
    expect(cueOf(undefined, one)).toBeNull();
    expect(cueOf(one, undefined)).toBeNull();
    expect(cueOf(one, game({ team: 'blue', reveals: [] }))).toBeNull();
    expect(cueOf(one, { revealed: [null, null], log: [] })).toBeNull();
  });

  it('takes the last of several reveals a screen missed', () => {
    const start = game({ team: 'blue', reveals: [] });
    expect(cueOf(start, game({ team: 'blue', reveals: [0, 4] }))).toBe('santa');
    expect(cueOf(start, game({ team: 'blue', reveals: [0, 2] }))).toBe('whistle');
    expect(
      cueOf(start, game({ team: 'blue', reveals: [0, 1] }, { team: 'orange', reveals: [5] })),
    ).toBe('reindeer');
  });
});

describe('wonNow (D-33)', () => {
  it('is the moment a game ends, once, on a screen that saw it being played', () => {
    expect(wonNow({ phase: 'guess' }, { phase: 'over' })).toBe(true);
    expect(wonNow({ phase: 'hint' }, { phase: 'over' })).toBe(true);
    expect(wonNow({ phase: 'over' }, { phase: 'over' })).toBe(false);
    expect(wonNow({ phase: 'guess' }, { phase: 'guess' })).toBe(false);
  });

  it('is no win for a screen that opens on a finished game, or when the next game begins', () => {
    expect(wonNow(undefined, { phase: 'over' })).toBe(false);
    expect(wonNow({ phase: 'over' }, { phase: 'hint' })).toBe(false);
    expect(wonNow({ phase: 'guess' }, undefined)).toBe(false);
  });
});
