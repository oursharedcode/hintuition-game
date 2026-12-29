// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { createRng } from './rng.ts';
import {
  addBot,
  applyPlayerAction,
  botTakeover,
  botToMove,
  checkLineup,
  leaveSeat,
  movePlayer,
  rematch,
  removeBot,
  seatOfPlayer,
  startRoom,
  takeoverError,
  takeSeat,
  type PlayerAction,
} from './seats.ts';
import type { Game, Role, Room, Seat, Team, WordList } from './types.ts';

const listOf = (n: number): WordList => ({
  words: Array.from({ length: n }, (_, i) => `w${i + 1}`),
  themes: {},
});
const pool = listOf(40);

const emptyRoom = (): Room => ({
  code: 'BCDFG',
  hostPlayerId: 'p1',
  settings: {
    board: '4x5',
    lang: 'en',
    themes: [],
    difficulty: 'normal',
    hintSec: 0,
    guessSec: 0,
    botLevel: 'easy',
    christmas: false,
  },
  seats: [],
  players: [],
  boardScreens: 0,
  usedWords: [],
  lastActivity: 0,
});

function seat(team: Team, role: Role, kind: Seat['kind'], n = 1): Seat {
  const id = `${team}-${role}-${n}`;
  return {
    id,
    team,
    role,
    kind,
    name: id,
    connected: true,
    ...(kind === 'human' && { playerId: id }),
  };
}

const humans4: Seat[] = [
  seat('blue', 'hinter', 'human'),
  seat('blue', 'guesser', 'human'),
  seat('orange', 'hinter', 'human'),
  seat('orange', 'guesser', 'human'),
];
const withSeats = (seats: Seat[]): Room => ({ ...emptyRoom(), seats });

function must<T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> {
  expect(r.ok).toBe(true);
  return r as Extract<T, { ok: true }>;
}

describe('checkLineup', () => {
  it('accepts the four line-ups of HN-ROOM-3', () => {
    expect(checkLineup(humans4)).toBeNull(); // 4 humans
    const vsBots = [
      seat('blue', 'hinter', 'human'),
      seat('blue', 'guesser', 'human'),
      seat('orange', 'hinter', 'bot'),
      seat('orange', 'guesser', 'bot'),
    ];
    expect(checkLineup(vsBots)).toBeNull(); // 2 humans + 2 bots
    const oneBot = [...humans4.slice(0, 3), seat('orange', 'guesser', 'bot')];
    expect(checkLineup(oneBot)).toBeNull(); // 3 humans + 1 bot
    const solo = [
      seat('blue', 'hinter', 'bot'),
      seat('blue', 'guesser', 'human'),
      seat('orange', 'hinter', 'bot'),
      seat('orange', 'guesser', 'bot'),
    ];
    expect(checkLineup(solo)).toBeNull(); // 1 human + 3 bots
    const five = [...humans4, ...[2, 3, 4, 5].map((n) => seat('blue', 'guesser', 'human', n))];
    expect(checkLineup(five)).toBeNull(); // 5 Guessers
  });

  it('refuses a line-up that breaks the rules', () => {
    expect(checkLineup([])).toBe('bad-hinters');
    expect(checkLineup(humans4.slice(1))).toBe('bad-hinters');
    expect(checkLineup([...humans4, seat('blue', 'hinter', 'human', 2)])).toBe('bad-hinters');
    expect(checkLineup([humans4[0]!, humans4[2]!, humans4[3]!])).toBe('no-guesser');
    expect(checkLineup(humans4.map((s) => ({ ...s, kind: 'bot' as const })))).toBe('no-human');
    const six = [2, 3, 4, 5, 6].map((n) => seat('blue', 'guesser', 'human', n));
    expect(checkLineup([...humans4, ...six])).toBe('too-many-guessers');
    expect(checkLineup([...humans4, seat('blue', 'guesser', 'bot', 2)])).toBe('mixed-guessers');
    // A bot in a person's seat guesses alone too (HN-ROOM-6).
    const held: Seat = { ...seat('blue', 'guesser', 'human', 2), byBot: true };
    expect(checkLineup([...humans4, held])).toBe('mixed-guessers');
  });
});

describe('startRoom', () => {
  const rng = () => createRng(7);

  it('starts a game from a valid lobby, host only', () => {
    const room = withSeats(humans4);
    const started = must(startRoom(room, 'p1', pool, rng(), 1000));
    expect(started.room.game?.phase).toBe('hint');
    expect(started.room.game?.words).toHaveLength(20);
    expect(startRoom(room, 'p2', pool, rng(), 0)).toEqual({ ok: false, error: 'not-host' });
  });

  it('refuses while a game exists and when the line-up is wrong', () => {
    const started = must(startRoom(withSeats(humans4), 'p1', pool, rng(), 0)).room;
    expect(startRoom(started, 'p1', pool, rng(), 0)).toEqual({ ok: false, error: 'game-running' });
    expect(startRoom(withSeats(humans4.slice(1)), 'p1', pool, rng(), 0)).toEqual({
      ok: false,
      error: 'bad-hinters',
    });
  });

  it('records each board’s words and never repeats one until the list runs out', () => {
    const list = listOf(50);
    let room = withSeats(humans4);
    const seen = new Set<string>();
    for (let g = 0; g < 2; g++) {
      room = must(startRoom(room, 'p1', list, createRng(g), 0)).room;
      for (const w of room.game!.words) {
        expect(seen.has(w)).toBe(false);
        seen.add(w);
      }
      room = must(rematch({ ...room, game: { ...room.game!, phase: 'over' } }, 'p1', false)).room;
    }
    expect(room.usedWords).toHaveLength(40);
    // The third board takes the ten leftovers, then ten used words not on the second board.
    const third = must(startRoom(room, 'p1', list, createRng(9), 0)).room;
    const words = third.game!.words;
    expect(new Set(words).size).toBe(20);
    const second = room.usedWords.slice(20);
    for (const w of list.words.filter((x) => !room.usedWords.includes(x)))
      expect(words).toContain(w);
    expect(words.filter((w) => second.includes(w))).toEqual([]);
    expect(third.usedWords).toEqual(words);
  });

  it('uses the timers from the settings', () => {
    const room = {
      ...withSeats(humans4),
      settings: { ...emptyRoom().settings, hintSec: 60 as const },
    };
    expect(must(startRoom(room, 'p1', pool, rng(), 1000)).room.game?.timerEndsAt).toBe(61000);
  });
});

describe('applyPlayerAction', () => {
  const blueTurn = (): Room => {
    const seats = [...humans4, seat('blue', 'guesser', 'human', 2)];
    const room = must(startRoom(withSeats(seats), 'p1', pool, createRng(3), 0)).room;
    // Make blue the team to move whatever the seed drew.
    return { ...room, game: { ...room.game!, turn: 'blue' } };
  };
  const hint: PlayerAction = { t: 'hint', word: 'tree', count: 2 };

  it('lets only the turn team’s Hinter give the hint, and records their seat', () => {
    const room = blueTurn();
    const done = must(applyPlayerAction(room, 'blue-hinter-1', hint, 0)).room;
    expect(done.game?.phase).toBe('guess');
    expect(done.game?.hint?.seatId).toBe('blue-hinter-1');
    expect(applyPlayerAction(room, 'orange-hinter-1', hint, 0)).toEqual({
      ok: false,
      error: 'not-your-team',
    });
    expect(applyPlayerAction(room, 'blue-guesser-1', hint, 0)).toEqual({
      ok: false,
      error: 'wrong-role',
    });
  });

  it('logs the cards a bot’s hint meant, and lets only that Hinter pass', () => {
    const room = blueTurn();
    const meant = { ...hint, intended: [1, 4] };
    const hinted = must(applyPlayerAction(room, 'blue-hinter-1', meant, 0)).room;
    expect(hinted.game?.log[0]?.intended).toEqual([1, 4]);
    const passed = must(applyPlayerAction(room, 'blue-hinter-1', { t: 'pass' }, 0)).room;
    expect(passed.game).toMatchObject({ phase: 'hint', turn: 'orange', log: [] });
    const by = (seatId: string) => applyPlayerAction(room, seatId, { t: 'pass' }, 0);
    expect(by('orange-hinter-1')).toEqual({ ok: false, error: 'not-your-team' });
    expect(by('blue-guesser-1')).toEqual({ ok: false, error: 'wrong-role' });
  });

  it('lets any Guesser of the turn team suggest, reveal and end the turn; no one else', () => {
    const guessing = must(applyPlayerAction(blueTurn(), 'blue-hinter-1', hint, 0)).room;
    expect(applyPlayerAction(guessing, 'blue-hinter-1', { t: 'reveal', card: 0 }, 0)).toEqual({
      ok: false,
      error: 'wrong-role',
    });
    expect(applyPlayerAction(guessing, 'orange-guesser-1', { t: 'suggest', card: 0 }, 0)).toEqual({
      ok: false,
      error: 'not-your-team',
    });
    const card = guessing.game!.map.findIndex((k) => k === 'blue');
    const revealed = must(applyPlayerAction(guessing, 'blue-guesser-2', { t: 'reveal', card }, 0));
    expect(revealed.room.game?.revealed[card]).toBe('blue');
    const ended = must(applyPlayerAction(revealed.room, 'blue-guesser-1', { t: 'endTurn' }, 0));
    expect(ended.room.game?.turn).toBe('orange');
  });

  it('toggles suggestions per seat, through the whole guess phase', () => {
    let room = must(applyPlayerAction(blueTurn(), 'blue-hinter-1', hint, 0)).room;
    const s = (id: string, card: number) =>
      must(applyPlayerAction(room, id, { t: 'suggest', card }, 0)).room;
    room = s('blue-guesser-1', 4);
    room = s('blue-guesser-2', 4);
    expect(room.game?.suggestions[4]).toEqual(['blue-guesser-1', 'blue-guesser-2']);
    room = s('blue-guesser-1', 4);
    expect(room.game?.suggestions[4]).toEqual(['blue-guesser-2']);
    room = s('blue-guesser-2', 4);
    expect(room.game?.suggestions).toEqual({});
    // Still allowed after a reveal in the same turn.
    const card = room.game!.map.findIndex((k) => k === 'blue');
    room = must(applyPlayerAction(room, 'blue-guesser-1', { t: 'reveal', card }, 0)).room;
    const other = room.game!.revealed.findIndex((r) => r === null);
    expect(
      must(applyPlayerAction(room, 'blue-guesser-1', { t: 'suggest', card: other }, 0)).room.game
        ?.suggestions[other],
    ).toEqual(['blue-guesser-1']);
  });

  it('refuses a bad or revealed card, and a suggestion in the hint phase', () => {
    const room = blueTurn();
    expect(applyPlayerAction(room, 'blue-guesser-1', { t: 'suggest', card: 0 }, 0)).toEqual({
      ok: false,
      error: 'wrong-phase',
    });
    const guessing = must(applyPlayerAction(room, 'blue-hinter-1', hint, 0)).room;
    const sug = (card: number) =>
      applyPlayerAction(guessing, 'blue-guesser-1', { t: 'suggest', card }, 0);
    expect(sug(99)).toEqual({ ok: false, error: 'bad-card' });
    const card = guessing.game!.map.findIndex((k) => k === 'blue');
    const after = must(
      applyPlayerAction(guessing, 'blue-guesser-1', { t: 'reveal', card }, 0),
    ).room;
    expect(applyPlayerAction(after, 'blue-guesser-1', { t: 'suggest', card }, 0)).toEqual({
      ok: false,
      error: 'already-revealed',
    });
  });

  it('refuses with no game, an unknown seat, and after the end', () => {
    expect(applyPlayerAction(withSeats(humans4), 'x', hint, 0)).toEqual({
      ok: false,
      error: 'no-game',
    });
    const room = blueTurn();
    expect(applyPlayerAction(room, 'nobody', hint, 0)).toEqual({ ok: false, error: 'not-seated' });
    const over = { ...room, game: { ...room.game!, phase: 'over' as const } };
    expect(applyPlayerAction(over, 'blue-hinter-1', hint, 0)).toEqual({
      ok: false,
      error: 'game-over',
    });
  });
});

describe('botToMove', () => {
  const seats = [
    seat('blue', 'hinter', 'bot'),
    seat('blue', 'guesser', 'human'),
    seat('orange', 'hinter', 'human'),
    seat('orange', 'guesser', 'bot'),
  ];
  const at = (turn: Team, phase: Game['phase']): Room => {
    const room = must(startRoom(withSeats(seats), 'p1', pool, createRng(1), 0)).room;
    return { ...room, game: { ...room.game!, turn, phase } };
  };

  it('is the bot whose turn it is, in its own phase', () => {
    expect(botToMove(at('blue', 'hint'))?.id).toBe('blue-hinter-1');
    expect(botToMove(at('orange', 'guess'))?.id).toBe('orange-guesser-1');
  });

  it('is the bot that plays a person’s seat, for as long as it does (HN-ROOM-6)', () => {
    const room = at('blue', 'guess');
    const held = room.seats.map((s): Seat =>
      s.id === 'blue-guesser-1' ? { ...s, byBot: true } : s,
    );
    expect(botToMove({ ...room, seats: held })?.id).toBe('blue-guesser-1');
    expect(botToMove(room)).toBeUndefined();
  });

  it('is nobody when a person must move, when the game is over and in the lobby', () => {
    expect(botToMove(at('blue', 'guess'))).toBeUndefined();
    expect(botToMove(at('orange', 'hint'))).toBeUndefined();
    expect(botToMove(at('blue', 'over'))).toBeUndefined();
    expect(botToMove(withSeats(seats))).toBeUndefined();
  });
});

describe('rematch', () => {
  const finishedRoom = (lobby: Room): Room => {
    const room = must(startRoom(lobby, 'p1', pool, createRng(5), 0)).room;
    return { ...room, game: { ...room.game!, phase: 'over', winner: 'blue' } };
  };
  const finished = (seats: Seat[]): Room => finishedRoom(withSeats(seats));
  const roles = (room: Room) => room.seats.map((s) => `${s.id}:${s.name}`);

  it('goes back to the lobby with the seats kept and the used words kept', () => {
    const over = finished(humans4);
    const lobby = must(rematch(over, 'p1', false)).room;
    expect(lobby.game).toBeUndefined();
    expect('game' in lobby).toBe(false);
    expect(lobby.seats).toBe(over.seats);
    expect(lobby.usedWords).toEqual(over.usedWords);
    expect(lobby.usedWords).toHaveLength(20);
    expect(checkLineup(lobby.seats)).toBeNull();
  });

  it('is for the host, and only once the game is over', () => {
    const over = finished(humans4);
    expect(rematch(over, 'p2', false)).toEqual({ ok: false, error: 'not-host' });
    expect(rematch(withSeats(humans4), 'p1', false)).toEqual({ ok: false, error: 'not-over' });
    const running = must(startRoom(withSeats(humans4), 'p1', pool, createRng(5), 0)).room;
    expect(rematch(running, 'p1', true)).toEqual({ ok: false, error: 'not-over' });
  });

  it('swaps the teams and passes the Hinter role to the next human Guesser', () => {
    const seats = [...humans4, seat('blue', 'guesser', 'human', 2)];
    const swapped = must(rematch(finished(seats), 'p1', true)).room;
    expect(checkLineup(swapped.seats)).toBeNull();
    // Names are the old seat ids: the blue players are now orange, and the orange ones blue.
    const byName = (name: string) => swapped.seats.find((s) => s.name === name)!;
    expect(byName('blue-hinter-1')).toMatchObject({ team: 'orange', role: 'guesser' });
    expect(byName('blue-guesser-1')).toMatchObject({ team: 'orange', role: 'hinter' });
    expect(byName('blue-guesser-2')).toMatchObject({ team: 'orange', role: 'guesser' });
    expect(byName('orange-hinter-1')).toMatchObject({ team: 'blue', role: 'guesser' });
    expect(byName('orange-guesser-1')).toMatchObject({ team: 'blue', role: 'hinter' });
    expect(roles(swapped).sort()).toEqual(
      [
        'orange-hinter-1:blue-guesser-1',
        'orange-guesser-1:blue-guesser-2',
        'orange-guesser-2:blue-hinter-1',
        'blue-hinter-1:orange-guesser-1',
        'blue-guesser-1:orange-hinter-1',
      ].sort(),
    );
    // Swapping again rotates on: the old Hinter is last in line, so the next one steps up.
    const again = must(rematch(finishedRoom(swapped), 'p1', true)).room;
    expect(checkLineup(again.seats)).toBeNull();
    expect(again.seats.find((s) => s.team === 'blue' && s.role === 'hinter')?.name).toBe(
      'blue-guesser-2',
    );
  });

  it('keeps bots in their roles through a swap, in all four line-ups', () => {
    const bots = (...ids: string[]) =>
      humans4.map((s) => (ids.includes(s.id) ? { ...s, kind: 'bot' as const } : s));
    const lineups = [
      humans4,
      bots('orange-hinter-1', 'orange-guesser-1'), // 2 humans + 2 bots
      bots('orange-guesser-1'), // 3 humans + 1 bot
      bots('blue-hinter-1', 'orange-hinter-1', 'orange-guesser-1'), // 1 human + 3 bots
    ];
    for (const seats of lineups) {
      const swapped = must(rematch(finished(seats), 'p1', true)).room;
      expect(checkLineup(swapped.seats)).toBeNull();
      const botsBefore = seats.filter((s) => s.kind === 'bot').map((s) => `${s.role}`);
      const botsAfter = swapped.seats.filter((s) => s.kind === 'bot').map((s) => `${s.role}`);
      expect(botsAfter.sort()).toEqual(botsBefore.sort());
    }
  });

  it('keeps a bot in a person’s seat in its role through a swap (HN-ROOM-6)', () => {
    const held = (id: string) =>
      [...humans4, seat('orange', 'guesser', 'human', 2)].map((s): Seat =>
        s.id === id ? { ...s, away: true, byBot: true } : s,
      );
    // Its Hinter's seat stays the Hinter's, so no person of that team changes role.
    const hinter = must(rematch(finished(held('orange-hinter-1')), 'p1', true)).room;
    expect(hinter.seats.filter((s) => s.team === 'blue').map((s) => `${s.role}:${s.name}`)).toEqual(
      ['hinter:orange-hinter-1', 'guesser:orange-guesser-1', 'guesser:orange-guesser-2'],
    );
    expect(hinter.seats.find((s) => s.name === 'orange-hinter-1')).toMatchObject({
      away: true,
      byBot: true,
    });
    // Its Guesser's seat stays a Guesser's, and the team's Hinter has nobody to swap with.
    const guesser = must(rematch(finished(held('blue-guesser-1')), 'p1', true)).room;
    expect(guesser.seats.find((s) => s.name === 'blue-guesser-1')).toMatchObject({
      team: 'orange',
      role: 'guesser',
      byBot: true,
    });
    expect(guesser.seats.find((s) => s.name === 'blue-hinter-1')?.role).toBe('hinter');
  });
});

describe('seat changes', () => {
  it('lets humans take, change and leave seats', () => {
    let room = must(takeSeat(emptyRoom(), 'p1', 'Ana', 'blue', 'hinter')).room;
    expect(seatOfPlayer(room, 'p1')?.id).toBe('blue-hinter-1');
    expect(must(takeSeat(room, 'p1', 'Ana', 'blue', 'hinter')).room).toBe(room);
    room = must(takeSeat(room, 'p1', 'Ana', 'orange', 'guesser')).room;
    expect(room.seats.map((s) => s.id)).toEqual(['orange-guesser-1']);
    room = must(leaveSeat(room, 'p1')).room;
    expect(room.seats).toEqual([]);
    expect(leaveSeat(room, 'p1')).toEqual({ ok: false, error: 'not-seated' });
  });

  it('keeps one Hinter and at most five human Guessers per team', () => {
    let room = must(takeSeat(emptyRoom(), 'p1', 'A', 'blue', 'hinter')).room;
    expect(takeSeat(room, 'p2', 'B', 'blue', 'hinter')).toEqual({ ok: false, error: 'seat-taken' });
    for (let n = 2; n <= 6; n++) room = must(takeSeat(room, `p${n}`, 'G', 'blue', 'guesser')).room;
    expect(takeSeat(room, 'p7', 'G', 'blue', 'guesser')).toEqual({ ok: false, error: 'team-full' });
  });

  it('never mixes a bot Guesser with human Guessers', () => {
    const host = 'p1';
    let room = must(addBot(emptyRoom(), host, 'blue', 'guesser')).room;
    expect(room.seats[0]?.name).toBe('Bot · Easy');
    expect(takeSeat(room, 'p2', 'B', 'blue', 'guesser')).toEqual({
      ok: false,
      error: 'bot-guesser',
    });
    expect(addBot(room, host, 'blue', 'guesser')).toEqual({ ok: false, error: 'seat-taken' });
    room = must(removeBot(room, host, 'blue-guesser-1')).room;
    room = must(takeSeat(room, 'p2', 'B', 'blue', 'guesser')).room;
    expect(addBot(room, host, 'blue', 'guesser')).toEqual({ ok: false, error: 'human-guessers' });
    expect(addBot(room, host, 'blue', 'hinter').ok).toBe(true);
    const hinted = must(addBot(room, host, 'blue', 'hinter')).room;
    expect(addBot(hinted, host, 'blue', 'hinter')).toEqual({ ok: false, error: 'seat-taken' });
  });

  it('adds a bot only in a word language that has bots', () => {
    const lobby = emptyRoom();
    const german: Room = { ...lobby, settings: { ...lobby.settings, lang: 'de' } };
    expect(addBot(german, 'p1', 'blue', 'hinter')).toEqual({ ok: false, error: 'no-bots' });
    expect(addBot(german, 'p2', 'blue', 'hinter')).toEqual({ ok: false, error: 'not-host' });
  });

  it('lets the host move a player, add and remove bots; nobody else', () => {
    const players = [
      { playerId: 'p2', name: 'B', connected: true },
      { playerId: 'p3', name: 'C', connected: true },
      { playerId: 'p4', name: '', connected: true },
    ];
    const lobby: Room = { ...emptyRoom(), players };
    const room = must(takeSeat(lobby, 'p2', 'B', 'blue', 'guesser')).room;
    // A player with no seat can be moved onto one; one with no name yet cannot.
    expect(must(movePlayer(room, 'p1', 'p3', 'orange', 'guesser')).room.seats[1]).toMatchObject({
      playerId: 'p3',
      name: 'C',
    });
    expect(movePlayer(room, 'p1', 'p4', 'orange', 'guesser')).toEqual({
      ok: false,
      error: 'no-such-player',
    });
    expect(movePlayer(room, 'p2', 'p2', 'blue', 'hinter')).toEqual({
      ok: false,
      error: 'not-host',
    });
    expect(movePlayer(room, 'p1', 'p9', 'blue', 'hinter')).toEqual({
      ok: false,
      error: 'no-such-player',
    });
    const moved = must(movePlayer(room, 'p1', 'p2', 'orange', 'hinter')).room;
    expect(moved.seats[0]).toMatchObject({ team: 'orange', role: 'hinter', name: 'B' });
    expect(addBot(room, 'p2', 'blue', 'hinter')).toEqual({ ok: false, error: 'not-host' });
    const withBot = must(addBot(room, 'p1', 'orange', 'hinter')).room;
    expect(removeBot(withBot, 'p2', 'orange-hinter-1')).toEqual({ ok: false, error: 'not-host' });
    expect(removeBot(withBot, 'p1', 'nope')).toEqual({ ok: false, error: 'no-such-seat' });
    expect(removeBot(withBot, 'p1', 'blue-guesser-1')).toEqual({ ok: false, error: 'not-a-bot' });
  });

  it('keeps the marks of a player who is away when the host moves them (HN-ROOM-6)', () => {
    const players = [{ playerId: 'p2', name: 'B', connected: false }];
    const seated = must(takeSeat({ ...emptyRoom(), players }, 'p2', 'B', 'blue', 'guesser')).room;
    const mark = (marks: Partial<Seat>): Room => ({
      ...seated,
      seats: seated.seats.map((s) => ({ ...s, ...marks })),
    });
    const moved = (room: Room, role: Role) => movePlayer(room, 'p1', 'p2', 'orange', role);
    expect(must(moved(mark({ away: true }), 'hinter')).room.seats).toEqual([
      { ...seated.seats[0], id: 'orange-hinter-1', team: 'orange', role: 'hinter', away: true },
    ]);
    expect(must(moved(mark({ away: true, byBot: true }), 'guesser')).room.seats[0]).toMatchObject({
      id: 'orange-guesser-1',
      away: true,
      byBot: true,
    });
    expect(must(moved(seated, 'hinter')).room.seats[0]).not.toHaveProperty('away');
    // With a bot in it, the seat counts as a bot's: nobody guesses beside it.
    const held = mark({ away: true, byBot: true });
    expect(takeSeat(held, 'p3', 'C', 'blue', 'guesser')).toEqual({
      ok: false,
      error: 'bot-guesser',
    });
    const beside = must(takeSeat(held, 'p3', 'C', 'orange', 'guesser')).room;
    expect(moved(beside, 'guesser')).toEqual({ ok: false, error: 'human-guessers' });
  });

  it('allows no seat change once a game exists', () => {
    const started = must(startRoom(withSeats(humans4), 'p1', pool, createRng(1), 0)).room;
    const err = { ok: false, error: 'game-running' };
    expect(takeSeat(started, 'p1', 'A', 'blue', 'hinter')).toEqual(err);
    expect(leaveSeat(started, 'blue-hinter-1')).toEqual(err);
    expect(addBot(started, 'p1', 'blue', 'guesser')).toEqual(err);
    expect(removeBot(started, 'p1', 'x')).toEqual(err);
  });
});

describe('botTakeover (HN-ROOM-6)', () => {
  const HOST = 'p1';
  /** A running game in which the player of each seat named here has been away for 60 s. */
  const game = (seats: Seat[], ...away: string[]): Room => {
    const room = must(startRoom(withSeats(seats), HOST, pool, createRng(1), 0)).room;
    return {
      ...room,
      seats: room.seats.map((s): Seat => (away.includes(s.id) ? { ...s, away: true } : s)),
    };
  };
  const refusal = (room: Room, seatId: string, by = HOST) => {
    const result = botTakeover(room, by, seatId);
    return result.ok ? null : result.error;
  };

  it('puts a bot in the seat of a player who is away, and leaves the seat theirs', () => {
    const room = game(humans4, 'orange-hinter-1', 'orange-guesser-1');
    const taken = must(botTakeover(room, HOST, 'orange-guesser-1')).room;
    expect(taken.seats[3]).toEqual({ ...room.seats[3], byBot: true });
    expect(taken.seats.slice(0, 3)).toEqual(room.seats.slice(0, 3));
    expect(taken.game).toBe(room.game);
    // A Hinter's seat too, and then the whole team is played by bots.
    const both = must(botTakeover(taken, HOST, 'orange-hinter-1')).room;
    expect(both.seats[2]).toMatchObject({
      kind: 'human',
      playerId: 'orange-hinter-1',
      byBot: true,
    });
  });

  it('is the host’s, in a running game, for a person who is away', () => {
    const room = game(humans4, 'orange-guesser-1');
    expect(refusal(room, 'orange-guesser-1', 'p2')).toBe('not-host');
    expect(refusal(room, 'nope')).toBe('no-such-seat');
    expect(refusal(room, 'orange-hinter-1')).toBe('not-away');
    const { game: played, ...lobby } = room;
    expect(refusal(lobby, 'orange-guesser-1')).toBe('no-game');
    const over: Room = { ...room, game: { ...played!, phase: 'over' } };
    expect(refusal(over, 'orange-guesser-1')).toBe('no-game');
    const german: Room = { ...room, settings: { ...room.settings, lang: 'de' } };
    expect(refusal(german, 'orange-guesser-1')).toBe('no-bots');
    const taken = must(botTakeover(room, HOST, 'orange-guesser-1')).room;
    expect(refusal(taken, 'orange-guesser-1')).toBe('not-a-person');
    const withBot = game([...humans4.slice(0, 3), seat('orange', 'guesser', 'bot')]);
    expect(refusal(withBot, 'orange-guesser-1')).toBe('not-a-person');
  });

  it('leaves a Guesser’s seat to the team’s other Guessers (HN-ROOM-2)', () => {
    const seats = [...humans4, seat('orange', 'guesser', 'human', 2)];
    const room = game(seats, 'orange-guesser-1', 'orange-hinter-1');
    expect(refusal(room, 'orange-guesser-1')).toBe('human-guessers');
    expect(takeoverError(room, room.seats[3]!)).toBe('human-guessers');
    expect(takeoverError(room, room.seats[2]!)).toBeNull();
  });
});
