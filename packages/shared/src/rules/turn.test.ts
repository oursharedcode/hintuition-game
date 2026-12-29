// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { dealBoard, type Board } from './board.ts';
import { createRng, type Rng } from './rng.ts';
import {
  applyAction,
  otherTeam,
  startGame,
  type GameAction,
  type TimerSettings,
  type TurnResult,
} from './turn.ts';
import type { BoardSize, CardKind, Game, Team } from './types.ts';

const OFF: TimerSettings = { hintSec: 0, guessSec: 0 };
const TIMED: TimerSettings = { hintSec: 60, guessSec: 90 };

const pool = Array.from({ length: 40 }, (_, i) => `w${String(i + 1).padStart(2, '0')}`);

// A fixed 4×5 board. Blue starts: cards 0–7 blue, 8–14 orange, 15–18 neutral, 19 the trap.
const board: Board = {
  words: pool.slice(0, 20),
  map: [
    ...Array<CardKind>(8).fill('blue'),
    ...Array<CardKind>(7).fill('orange'),
    ...Array<CardKind>(4).fill('neutral'),
    'trap',
  ],
  starting: 'blue',
};
const NEUTRAL = 15;
const TRAP = 19;

const hint = (count: number, word = 'river'): GameAction => ({
  t: 'hint',
  word,
  count,
  seatId: 's1',
});
const reveal = (card: number): GameAction => ({ t: 'reveal', card });
const END: GameAction = { t: 'endTurn' };
const PASS: GameAction = { t: 'pass' };
const TIMEOUT: GameAction = { t: 'timeout' };

function must(result: TurnResult): Game {
  if (!result.ok) throw new Error(result.error);
  return result.game;
}
const errorOf = (result: TurnResult) => (result.ok ? undefined : result.error);

/** Applies the actions in order; every one must be legal. */
function run(game: Game, actions: GameAction[], timers = OFF, now = 0): Game {
  return actions.reduce((g, a) => must(applyAction(g, a, now, timers)), game);
}
const fresh = (timers = OFF, now = 0) => startGame(board, now, timers);

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

describe('startGame', () => {
  it('opens on the starting team’s hint with nothing revealed and no timer', () => {
    const game = fresh();
    expect(game).toEqual({
      words: board.words,
      map: board.map,
      revealed: Array(20).fill(null),
      starting: 'blue',
      turn: 'blue',
      phase: 'hint',
      revealsLeft: 0,
      log: [],
      suggestions: {},
    });
    expect('timerEndsAt' in game).toBe(false);
    expect(game.words).not.toBe(board.words);
    expect(game.map).not.toBe(board.map);
  });

  it('starts the hint timer when one is set', () => {
    expect(fresh(TIMED, 1000).timerEndsAt).toBe(61_000);
  });
});

describe('hint', () => {
  it('opens the guess phase with count + 1 reveals and logs the hint', () => {
    const game = run(fresh(), [hint(2)]);
    expect(game.phase).toBe('guess');
    expect(game.turn).toBe('blue');
    expect(game.hint).toEqual({ word: 'river', count: 2, seatId: 's1' });
    expect(game.revealsLeft).toBe(3);
    expect(game.log).toEqual([{ team: 'blue', word: 'river', count: 2, reveals: [] }]);
    expect('timerEndsAt' in game).toBe(false);
  });

  it('swaps the hint timer for the guess timer', () => {
    expect(run(fresh(TIMED), [hint(1)], TIMED, 5000).timerEndsAt).toBe(95_000);
    const hintTimerOnly = { hintSec: 60, guessSec: 0 } as const;
    expect('timerEndsAt' in run(fresh(hintTimerOnly), [hint(1)], hintTimerOnly)).toBe(false);
  });

  it.each([0, 10, -1, 1.5, Number.NaN])('rejects the number %s', (count) => {
    expect(errorOf(applyAction(fresh(), hint(count), 0, OFF))).toBe('bad-count');
  });

  it('accepts 1 and 9', () => {
    expect(run(fresh(), [hint(1)]).revealsLeft).toBe(2);
    expect(run(fresh(), [hint(9)]).revealsLeft).toBe(10);
  });

  it('is rejected during the guess phase', () => {
    expect(errorOf(applyAction(run(fresh(), [hint(1)]), hint(1), 0, OFF))).toBe('wrong-phase');
  });

  it('logs the cards that a bot’s hint meant, and nothing of the kind for a person', () => {
    const meant = { ...hint(2), intended: [3, 5] };
    expect(run(fresh(), [meant]).log).toEqual([
      { team: 'blue', word: 'river', count: 2, reveals: [], intended: [3, 5] },
    ]);
    expect('intended' in run(fresh(), [hint(2)]).log[0]!).toBe(false);
    // The current hint is on every screen, so the cards are not in it.
    expect('intended' in run(fresh(), [meant]).hint!).toBe(false);
    // They stay in the log while the cards of the hint are opened.
    expect(run(fresh(), [meant, reveal(3), END]).log[0]).toMatchObject({
      reveals: [3],
      intended: [3, 5],
    });
  });
});

describe('pass', () => {
  it('passes the turn with no hint logged', () => {
    const game = must(applyAction(fresh(TIMED), PASS, 10_000, TIMED));
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.log).toEqual([]);
    expect(game.timerEndsAt).toBe(70_000);
  });

  it('is rejected during the guess phase', () => {
    expect(errorOf(applyAction(run(fresh(), [hint(1)]), PASS, 0, OFF))).toBe('wrong-phase');
  });
});

describe('reveal', () => {
  it('own card: the team keeps guessing with one reveal fewer', () => {
    const game = run(fresh(), [hint(2), reveal(0)]);
    expect(game.phase).toBe('guess');
    expect(game.turn).toBe('blue');
    expect(game.revealed[0]).toBe('blue');
    expect(game.revealsLeft).toBe(2);
    expect(game.log[0]!.reveals).toEqual([0]);
  });

  it('own card on the last reveal: the turn passes', () => {
    const game = run(fresh(), [hint(1), reveal(0), reveal(1)]);
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.revealsLeft).toBe(0);
    expect('hint' in game).toBe(false);
    expect(game.log[0]!.reveals).toEqual([0, 1]);
  });

  it('neutral card: the turn passes', () => {
    const game = run(fresh(), [hint(3), reveal(NEUTRAL)]);
    expect(game.revealed[NEUTRAL]).toBe('neutral');
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.revealsLeft).toBe(0);
  });

  it('the other team’s card: it counts for them and the turn passes', () => {
    const game = run(fresh(), [hint(3), reveal(8)]);
    expect(game.revealed[8]).toBe('orange');
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
  });

  it('the trap: the other team wins at once', () => {
    const game = run(fresh(TIMED), [hint(3), reveal(TRAP)], TIMED);
    expect(game.phase).toBe('over');
    expect(game.winner).toBe('orange');
    expect(game.endReason).toBe('trap');
    expect(game.revealed[TRAP]).toBe('trap');
    expect('timerEndsAt' in game).toBe(false);
  });

  it('a team’s last card: that team wins, even with reveals to spare', () => {
    const game = run(fresh(), [hint(9), ...[0, 1, 2, 3, 4, 5, 6, 7].map(reveal)]);
    expect(game.phase).toBe('over');
    expect(game.winner).toBe('blue');
    expect(game.endReason).toBe('all-found');
    expect(game.revealsLeft).toBe(0);
  });

  it('a team’s last card on its last reveal: a win, not a passed turn', () => {
    const game = run(fresh(), [
      hint(5),
      ...[0, 1, 2, 3, 4, 5].map(reveal),
      hint(1),
      reveal(NEUTRAL),
      hint(1),
      reveal(6),
      reveal(7),
    ]);
    expect(game.phase).toBe('over');
    expect(game.winner).toBe('blue');
  });

  it('the other team’s last card: the other team wins', () => {
    const game = run(fresh(), [
      hint(1),
      reveal(NEUTRAL),
      hint(5),
      ...[8, 9, 10, 11, 12, 13].map(reveal),
      hint(1),
      reveal(14),
    ]);
    expect(game.turn).toBe('blue');
    expect(game.phase).toBe('over');
    expect(game.winner).toBe('orange');
    expect(game.endReason).toBe('all-found');
  });

  it.each([-1, 20, 1.5, Number.NaN])('rejects card %s', (card) => {
    expect(errorOf(applyAction(run(fresh(), [hint(1)]), reveal(card), 0, OFF))).toBe('bad-card');
  });

  it('rejects a card that is already revealed', () => {
    const game = run(fresh(), [hint(2), reveal(0)]);
    expect(errorOf(applyAction(game, reveal(0), 0, OFF))).toBe('already-revealed');
  });

  it('is rejected during the hint phase', () => {
    expect(errorOf(applyAction(fresh(), reveal(0), 0, OFF))).toBe('wrong-phase');
  });

  it('drops the suggestions on the revealed card, and all of them when the turn passes', () => {
    const marked: Game = { ...run(fresh(), [hint(2)]), suggestions: { 0: ['s2'], 1: ['s3'] } };
    const guessing = run(marked, [reveal(0)]);
    expect(guessing.suggestions).toEqual({ 1: ['s3'] });
    expect(run(guessing, [END]).suggestions).toEqual({});
  });
});

describe('endTurn', () => {
  it('is rejected before the first reveal', () => {
    expect(errorOf(applyAction(run(fresh(), [hint(2)]), END, 0, OFF))).toBe('no-reveal-yet');
  });

  it('passes the turn after one reveal', () => {
    const game = run(fresh(TIMED), [hint(2), reveal(0), END], TIMED, 2000);
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.revealsLeft).toBe(0);
    expect('hint' in game).toBe(false);
    expect(game.timerEndsAt).toBe(62_000);
  });

  it('is rejected during the hint phase', () => {
    expect(errorOf(applyAction(fresh(), END, 0, OFF))).toBe('wrong-phase');
  });
});

describe('timeout', () => {
  it('changes nothing when there is no timer', () => {
    expect(errorOf(applyAction(fresh(), TIMEOUT, 999_999, OFF))).toBe('timer-not-due');
  });

  it('changes nothing before the timer runs out', () => {
    expect(errorOf(applyAction(fresh(TIMED), TIMEOUT, 59_999, TIMED))).toBe('timer-not-due');
  });

  it('hint time out: the turn passes with no hint logged', () => {
    const game = must(applyAction(fresh(TIMED), TIMEOUT, 60_000, TIMED));
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.log).toEqual([]);
    expect(game.timerEndsAt).toBe(120_000);
  });

  it('guess time out: the turn ends, even with no reveal made', () => {
    const guessing = run(fresh(TIMED), [hint(2)], TIMED);
    expect(errorOf(applyAction(guessing, TIMEOUT, 89_999, TIMED))).toBe('timer-not-due');
    const game = must(applyAction(guessing, TIMEOUT, 90_000, TIMED));
    expect(game.phase).toBe('hint');
    expect(game.turn).toBe('orange');
    expect(game.revealsLeft).toBe(0);
    expect(game.timerEndsAt).toBe(150_000);
  });

  it('a second alarm for a turn that has already passed changes nothing', () => {
    const passed = must(applyAction(fresh(TIMED), TIMEOUT, 60_000, TIMED));
    expect(errorOf(applyAction(passed, TIMEOUT, 60_001, TIMED))).toBe('timer-not-due');
  });
});

describe('after the game is over', () => {
  it.each([hint(1), PASS, reveal(0), END, TIMEOUT])('rejects $t', (action) => {
    const over = run(fresh(), [hint(1), reveal(TRAP)]);
    expect(errorOf(applyAction(over, action, 0, OFF))).toBe('game-over');
  });
});

describe('purity', () => {
  it('never changes the game it is given', () => {
    let game = deepFreeze(fresh(TIMED));
    const actions = [hint(2), reveal(0), END, TIMEOUT, hint(1), reveal(NEUTRAL), PASS, hint(1)];
    let now = 0;
    for (const action of actions) {
      game = deepFreeze(must(applyAction(game, action, now, TIMED)));
      now += 200_000; // long enough for the timeout in the list to be due
    }
    expect(must(applyAction(game, reveal(TRAP), now, TIMED)).phase).toBe('over');
  });
});

describe('random games', () => {
  function randomMove(game: Game, rng: Rng): GameAction {
    if (game.phase === 'hint') return hint(1 + Math.floor(rng() * 9));
    const made = game.log[game.log.length - 1]!.reveals.length;
    if (made > 0 && rng() < 0.3) return END;
    const open = game.revealed.flatMap((r, i) => (r === null ? [i] : []));
    return reveal(open[Math.floor(rng() * open.length)]!);
  }

  it.each(['4x5', '5x5'] as BoardSize[])('%s: every game ends with one winner', (size) => {
    const reasons = new Set<string>();
    const winners = new Set<Team>();
    for (let seed = 0; seed < 300; seed++) {
      const rng = createRng(seed);
      const deal = { board: size, themes: [] as [], difficulty: 'normal' as const };
      const { board } = dealBoard(deal, { words: pool, themes: {} }, [], rng);
      let game = startGame(board, 0, OFF);
      for (let steps = 0; game.phase !== 'over'; steps++) {
        expect(steps).toBeLessThan(200);
        game = must(applyAction(game, randomMove(game, rng), 0, OFF));
        const shown = game.revealed;
        expect(shown.every((r, i) => r === null || r === game.map[i])).toBe(true);
        expect(game.revealsLeft).toBeGreaterThanOrEqual(0);
      }

      const found = (team: Team) => game.map.every((k, i) => k !== team || game.revealed[i]);
      const trapShown = game.revealed[game.map.indexOf('trap')] !== null;
      const winner = game.winner!;
      if (game.endReason === 'trap') {
        expect(trapShown).toBe(true);
        expect(winner).toBe(otherTeam(game.turn));
      } else {
        expect(game.endReason).toBe('all-found');
        expect(trapShown).toBe(false);
        expect(found(winner)).toBe(true);
      }
      expect(found(otherTeam(winner))).toBe(false);
      reasons.add(game.endReason!);
      winners.add(winner);
    }
    expect(reasons).toEqual(new Set(['trap', 'all-found']));
    expect(winners).toEqual(new Set(['blue', 'orange']));
  });
});
