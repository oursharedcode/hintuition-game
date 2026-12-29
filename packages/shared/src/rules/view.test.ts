// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { dealBoard, type Board } from './board.ts';
import { createRng, shuffle, type Rng } from './rng.ts';
import { applyAction, startGame, type GameAction, type TimerSettings } from './turn.ts';
import type { BoardSize, CardKind, Game, Room, Seat } from './types.ts';
import { viewFor, type RoomView, type Viewer } from './view.ts';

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
const TRAP = 19;

const seats: Seat[] = [
  {
    id: 'bh',
    team: 'blue',
    role: 'hinter',
    kind: 'human',
    playerId: 'p-bh',
    name: 'Ana',
    connected: true,
  },
  {
    id: 'bg1',
    team: 'blue',
    role: 'guesser',
    kind: 'human',
    playerId: 'p-bg1',
    name: 'Ben',
    connected: true,
  },
  {
    id: 'bg2',
    team: 'blue',
    role: 'guesser',
    kind: 'human',
    playerId: 'p-bg2',
    name: 'Cy',
    connected: false,
  },
  { id: 'oh', team: 'orange', role: 'hinter', kind: 'bot', name: 'Bot · Normal', connected: true },
  {
    id: 'og',
    team: 'orange',
    role: 'guesser',
    kind: 'human',
    playerId: 'p-og',
    name: 'Dee',
    connected: true,
  },
];

// The second entry carries a field that must never leave the server; the third has no name yet.
const players = [
  { playerId: 'p-bh', name: 'Ana', connected: true },
  { playerId: 'p-new', name: 'Eve', connected: true, tokenHash: 'secret-hash' },
  { playerId: 'p-anon', name: '', connected: true },
];
const shownPlayers = players.slice(0, 2).map(({ playerId, name, connected }) => ({
  playerId,
  name,
  connected,
}));

const player = (playerId: string): Viewer => ({ kind: 'player', playerId });
const BLUE_HINTER = player('p-bh');
const BLUE_GUESSER = player('p-bg1');
const ORANGE_GUESSER = player('p-og');
const BOARD: Viewer = { kind: 'board' };
const UNSEATED = player('p-new');
const ALL_VIEWERS = [BLUE_HINTER, BLUE_GUESSER, ORANGE_GUESSER, BOARD, UNSEATED];

const hint = (count: number): GameAction => ({ t: 'hint', word: 'river', count, seatId: 'bh' });
const reveal = (card: number): GameAction => ({ t: 'reveal', card });

function run(game: Game, actions: GameAction[], timers = OFF): Game {
  return actions.reduce((g, a) => {
    const result = applyAction(g, a, 0, timers);
    if (!result.ok) throw new Error(result.error);
    return result.game;
  }, game);
}

function roomWith(game?: Game): Room {
  return {
    code: 'BCDFG',
    hostPlayerId: 'p-bh',
    settings: {
      board: '4x5',
      lang: 'en',
      themes: [],
      difficulty: 'normal',
      hintSec: 0,
      guessSec: 0,
      botLevel: 'normal',
      christmas: false,
    },
    seats,
    players,
    boardScreens: 1,
    usedWords: pool.slice(0, 20),
    lastActivity: 1000,
    ...(game ? { game } : {}),
  };
}

// Mid-game: blue found card 0 and hit orange card 8; orange now guesses on a hint of 1.
const midPlayed = run(startGame(board, 0, OFF), [hint(2), reveal(0), reveal(8), hint(1)]);
const mid: Game = {
  ...midPlayed,
  log: midPlayed.log.map((entry, i) => (i === 0 ? { ...entry, intended: [0, 1] } : entry)),
  suggestions: { 9: ['og'], 3: ['bg1', 'bg2'], 4: ['og', 'bg1'] },
};
const shownMid: (CardKind | null)[] = Array(20).fill(null);
shownMid[0] = 'blue';
shownMid[8] = 'orange';

// Over: blue revealed the trap.
const overPlayed = run(startGame(board, 0, OFF), [hint(1), reveal(TRAP)]);
const over: Game = {
  ...overPlayed,
  log: overPlayed.log.map((entry) => ({ ...entry, intended: [0] })),
  suggestions: { 2: ['bg1'] },
};

const gameOf = (view: RoomView) => {
  if (!view.game) throw new Error('no game in view');
  return view.game;
};

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function objectsIn(value: unknown, seen = new Set<object>()): Set<object> {
  if (value !== null && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    Object.values(value).forEach((v) => objectsIn(v, seen));
  }
  return seen;
}

describe('map', () => {
  it('a Hinter sees the full map mid-game', () => {
    expect(gameOf(viewFor(roomWith(mid), BLUE_HINTER)).map).toEqual(board.map);
  });

  it.each([
    ['blue Guesser', BLUE_GUESSER],
    ['orange Guesser', ORANGE_GUESSER],
    ['Board screen', BOARD],
    ['player with no seat', UNSEATED],
  ])('a %s sees only the revealed cards mid-game', (_, viewer) => {
    const game = gameOf(viewFor(roomWith(mid), viewer));
    expect(game.map).toEqual(shownMid);
    expect(game.revealed).toEqual(shownMid);
  });

  it('a player cannot claim a bot seat', () => {
    const room: Room = { ...roomWith(mid), seats: [{ ...seats[3]!, playerId: 'p-x' }] };
    expect(gameOf(viewFor(room, player('p-x'))).map).toEqual(shownMid);
  });

  it('a seat that a bot plays for its player shows no more, to anyone (HN-ROOM-6)', () => {
    const held: Room = {
      ...roomWith(mid),
      seats: seats.map((s) => (s.playerId === 'p-og' ? { ...s, away: true, byBot: true } : s)),
    };
    for (const viewer of [ORANGE_GUESSER, BLUE_GUESSER, BOARD, UNSEATED]) {
      const view = viewFor(held, viewer);
      expect(gameOf(view).map).toEqual(shownMid);
      // Everyone is told whose seat the bot plays.
      expect(view.seats.find((s) => s.playerId === 'p-og')).toMatchObject({
        away: true,
        byBot: true,
      });
    }
  });

  it.each(ALL_VIEWERS.map((v) => [v]))('everyone sees the full map once the game is over', (v) => {
    const game = gameOf(viewFor(roomWith(over), v));
    expect(game.map).toEqual(board.map);
    expect(game.winner).toBe('orange');
    expect(game.endReason).toBe('trap');
  });
});

describe('suggestions', () => {
  it('a Hinter and a Guesser see only their own team’s, without empty cards', () => {
    const blue = { 3: ['bg1', 'bg2'], 4: ['bg1'] };
    expect(gameOf(viewFor(roomWith(mid), BLUE_HINTER)).suggestions).toEqual(blue);
    expect(gameOf(viewFor(roomWith(mid), BLUE_GUESSER)).suggestions).toEqual(blue);
    expect(gameOf(viewFor(roomWith(mid), ORANGE_GUESSER)).suggestions).toEqual({
      9: ['og'],
      4: ['og'],
    });
  });

  it.each([BOARD, UNSEATED].map((v) => [v]))('a viewer with no seat sees none', (v) => {
    expect(gameOf(viewFor(roomWith(mid), v)).suggestions).toEqual({});
  });

  it.each(ALL_VIEWERS.map((v) => [v]))('nobody sees any once the game is over', (v) => {
    expect(gameOf(viewFor(roomWith(over), v)).suggestions).toEqual({});
  });
});

describe('bot target cards (log intended)', () => {
  it.each(ALL_VIEWERS.map((v) => [v]))('are hidden from everyone mid-game', (v) => {
    const game = gameOf(viewFor(roomWith(mid), v));
    expect(game.log).toEqual(midPlayed.log);
    expect(JSON.stringify(game)).not.toContain('intended');
  });

  it.each(ALL_VIEWERS.map((v) => [v]))('are shown to everyone once the game is over', (v) => {
    expect(gameOf(viewFor(roomWith(over), v)).log).toEqual(over.log);
  });

  it('stay absent from an entry that has none, even at the end', () => {
    const game = gameOf(viewFor(roomWith(overPlayed), BOARD));
    expect(game.log).toEqual(overPlayed.log);
    expect('intended' in game.log[0]!).toBe(false);
  });
});

describe('room fields', () => {
  it.each(ALL_VIEWERS.map((v) => [v]))('lists named players and nothing else about them', (v) => {
    const view = viewFor(roomWith(mid), v);
    expect(view.players).toEqual(shownPlayers);
    expect(JSON.stringify(view)).not.toContain('secret-hash');
  });

  it('a lobby view has no game, and usedWords is never sent', () => {
    const view = viewFor(roomWith(), BOARD);
    expect(view).toEqual({
      code: 'BCDFG',
      hostPlayerId: 'p-bh',
      settings: roomWith().settings,
      seats,
      players: shownPlayers,
      boardScreens: 1,
      lastActivity: 1000,
    });
    expect('game' in view).toBe(false);
    expect('usedWords' in viewFor(roomWith(mid), BLUE_HINTER)).toBe(false);
  });

  it('copies the public game fields, and leaves out optional ones that are not set', () => {
    const timed = run(startGame(board, 0, TIMED), [hint(2)], TIMED);
    const game = gameOf(viewFor(roomWith(timed), BOARD));
    expect(game).toMatchObject({
      words: board.words,
      starting: 'blue',
      turn: 'blue',
      phase: 'guess',
      hint: { word: 'river', count: 2, seatId: 'bh' },
      revealsLeft: 3,
      timerEndsAt: timed.timerEndsAt,
    });
    const fresh = gameOf(viewFor(roomWith(startGame(board, 0, OFF)), BOARD));
    for (const key of ['hint', 'timerEndsAt', 'winner', 'endReason']) {
      expect(key in fresh).toBe(false);
    }
  });

  it('drops any field it does not know', () => {
    const room = { ...roomWith({ ...mid, secret: 'x' } as Game), secret: 'y' } as Room;
    expect(JSON.stringify(viewFor(room, BLUE_HINTER))).not.toContain('secret');
  });

  it('never changes the room and shares no object with it', () => {
    const room = deepFreeze(roomWith(mid));
    const before = JSON.parse(JSON.stringify(room)) as Room;
    const roomObjects = objectsIn(room);
    for (const viewer of ALL_VIEWERS) {
      for (const o of objectsIn(viewFor(room, viewer))) expect(roomObjects.has(o)).toBe(false);
    }
    expect(room).toEqual(before);
  });
});

describe('leaks in random games', () => {
  function randomMove(game: Game, rng: Rng): GameAction {
    if (game.phase === 'hint') return hint(1 + Math.floor(rng() * 9));
    const made = game.log[game.log.length - 1]!.reveals.length;
    if (made > 0 && rng() < 0.3) return { t: 'endTurn' };
    const open = game.revealed.flatMap((r, i) => (r === null ? [i] : []));
    return reveal(open[Math.floor(rng() * open.length)]!);
  }

  /** Adds random suggestions from every seat, and bot target cards on each hint. */
  function decorate(game: Game, rng: Rng): Game {
    const suggestions: Record<number, string[]> = {};
    for (let i = 0; i < 4; i++) {
      const card = Math.floor(rng() * game.words.length);
      suggestions[card] = [...(suggestions[card] ?? []), seats[Math.floor(rng() * 5)]!.id];
    }
    const log = game.log.map((e) => ({ ...e, intended: shuffle([0, 1, 2, 3, 4, 5], rng) }));
    return { ...game, suggestions, log };
  }

  /** The same game with the hidden cards' kinds and the bot target cards shuffled. */
  function twin(game: Game, rng: Rng): Game {
    const hidden = game.revealed.flatMap((r, i) => (r === null ? [i] : []));
    const kinds = shuffle(
      hidden.map((i) => game.map[i]!),
      rng,
    );
    const map = game.map.slice();
    hidden.forEach((card, k) => (map[card] = kinds[k]!));
    const log = game.log.map((e) => ({ ...e, intended: shuffle(hidden, rng).slice(0, 2) }));
    return { ...game, map, log };
  }

  it.each(['4x5', '5x5'] as BoardSize[])(
    '%s: no-map views are the same whatever the hidden cards are',
    (size) => {
      // Plain checks, gathered and asserted once: an expect() per step is far too slow.
      const problems: string[] = [];
      const seatTeam = new Map(seats.map((s) => [s.id, s.team]));
      const viewerTeam = new Map(seats.map((s) => [s.playerId, s.team]));
      const json = (game: Game, viewer: Viewer) => JSON.stringify(viewFor(roomWith(game), viewer));
      // A player with no seat takes the Board screen's path; the tables above cover it.
      const viewers = [BLUE_GUESSER, ORANGE_GUESSER, BOARD];
      let twinsThatDiffer = 0;
      for (let seed = 0; seed < 100; seed++) {
        const rng = createRng(seed);
        const deal = { board: size, themes: [] as [], difficulty: 'normal' as const };
        const { board } = dealBoard(deal, { words: pool, themes: {} }, [], rng);
        let game = startGame(board, 0, OFF);
        while (game.phase !== 'over') {
          const shown = decorate(game, rng);
          const other = twin(shown, rng);
          if (other.map.some((k, i) => k !== shown.map[i])) {
            twinsThatDiffer++;
            if (json(shown, BLUE_HINTER) === json(other, BLUE_HINTER)) {
              problems.push(`seed ${seed}: the Hinter cannot tell the twins apart`);
            }
          }
          const trapHidden = shown.revealed[shown.map.indexOf('trap')] === null;
          for (const viewer of viewers) {
            const view = viewFor(roomWith(shown), viewer);
            const text = JSON.stringify(view);
            const where = `seed ${seed}, ${JSON.stringify(viewer)}`;
            if (text !== json(other, viewer)) problems.push(`${where}: depends on hidden cards`);
            if (text.includes('intended')) problems.push(`${where}: bot targets sent`);
            if (trapHidden && text.includes('"trap"')) problems.push(`${where}: hidden trap sent`);
            const team = viewer.kind === 'player' ? viewerTeam.get(viewer.playerId) : undefined;
            const ids = Object.values(gameOf(view).suggestions).flat();
            if (ids.some((id) => seatTeam.get(id) !== team)) {
              problems.push(`${where}: another team’s suggestions sent`);
            }
          }
          game = run(game, [randomMove(game, rng)]);
        }
        for (const viewer of ALL_VIEWERS) {
          const map = gameOf(viewFor(roomWith(game), viewer)).map;
          if (map.some((k, i) => k !== game.map[i]))
            problems.push(`seed ${seed}: map not shown at end`);
        }
      }
      expect(problems).toEqual([]);
      expect(twinsThatDiffer).toBeGreaterThan(500);
    },
    20_000, // about 2 s locally; room for a slow CI runner
  );
});
