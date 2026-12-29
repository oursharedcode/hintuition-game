// SPDX-License-Identifier: AGPL-3.0-only
// Gate 1 (docs/tasks.md): 10,000 random legal games all end with exactly one winner and never
// leak the card map before the end. Rooms play five games each, with a rematch between games,
// so the used-word record and the swap move are exercised too.
import { describe, expect, it } from 'vitest';
import { createRng, type Rng } from './rng.ts';
import { applyPlayerAction, rematch, startRoom, type PlayerAction } from './seats.ts';
import { applyAction, otherTeam } from './turn.ts';
import {
  TEAMS,
  THEMES,
  type Role,
  type Room,
  type Seat,
  type Team,
  type Theme,
  type WordList,
} from './types.ts';
import { viewFor, type Viewer } from './view.ts';

const GAMES = 10_000;
const GAMES_PER_ROOM = 5;
const MAX_MOVES = 5000;
// Small, so the list and its themes run out often.
const words = Array.from({ length: 45 }, (_, i) => `w${i + 1}`);
const WORDS: WordList = {
  words,
  themes: Object.fromEntries(THEMES.map((t, n) => [t, words.filter((_, i) => i % 5 === n % 5)])),
};

const int = (r: Rng, n: number): number => Math.floor(r() * n);
const pick = <T>(r: Rng, items: readonly T[]): T => items[int(r, items.length)]!;

function newRoom(r: Rng): Room {
  const seats: Seat[] = [];
  const add = (team: Team, role: Role, n: number) =>
    seats.push({
      id: `${team}-${role}-${n}`,
      team,
      role,
      kind: 'human',
      playerId: `${team}-${role}-${n}`,
      name: `${team}-${role}-${n}`,
      connected: true,
    });
  for (const team of TEAMS) {
    add(team, 'hinter', 1);
    for (let n = 1; n <= 1 + int(r, 5); n++) add(team, 'guesser', n);
  }
  return {
    code: 'BCDFG',
    hostPlayerId: 'blue-hinter-1',
    settings: {
      board: pick(r, ['4x5', '5x5'] as const),
      lang: 'en',
      themes: pick(r, [[], ['animals', 'plants'], ['tales', 'food']] as const).slice() as
        [] | [Theme, Theme],
      difficulty: pick(r, ['easy', 'normal', 'hard'] as const),
      hintSec: pick(r, [0, 60] as const),
      guessSec: pick(r, [0, 60] as const),
      botLevel: 'easy',
      christmas: false,
    },
    seats,
    players: [],
    boardScreens: 1,
    usedWords: [],
    lastActivity: 0,
  };
}

/** Counts of views that showed a card the viewer should not know. */
function leaks(room: Room, everyone: boolean): number {
  const game = room.game!;
  const over = game.phase === 'over';
  const viewers: Viewer[] = [{ kind: 'board' }];
  if (everyone) {
    viewers.push({ kind: 'player', playerId: 'nobody' });
    for (const s of room.seats) viewers.push({ kind: 'player', playerId: s.playerId! });
  }
  let bad = 0;
  for (const viewer of viewers) {
    const seat =
      viewer.kind === 'player' ? room.seats.find((s) => s.playerId === viewer.playerId) : undefined;
    const view = viewFor(room, viewer).game!;
    const sees = over || seat?.role === 'hinter' ? game.map : game.revealed;
    for (let i = 0; i < game.map.length; i++) if (view.map[i] !== sees[i]) bad++;
    if (!over && view.log.some((e) => 'intended' in e)) bad++;
  }
  return bad;
}

/** Plays the room's running game to the end with random legal moves. Returns the leak count. */
function play(room: Room, r: Rng): { room: Room; leaks: number } {
  let now = 0;
  let bad = leaks(room, true);
  for (let step = 0; step < MAX_MOVES; step++) {
    const game = room.game!;
    if (game.phase === 'over') break;
    if (step === 8) bad += leaks(room, true);
    const team = game.turn;
    const hinter = room.seats.find((s) => s.team === team && s.role === 'hinter')!;
    const guessers = room.seats.filter((s) => s.team === team && s.role === 'guesser');
    let result: { ok: true; room: Room } | { ok: false; error: string };
    if (game.timerEndsAt !== undefined && r() < 0.03) {
      now = game.timerEndsAt;
      const t = applyAction(game, { t: 'timeout' }, now, room.settings);
      result = t.ok ? { ok: true, room: { ...room, game: t.game } } : t;
    } else if (game.phase === 'hint') {
      const action: PlayerAction = { t: 'hint', word: `hint${step}`, count: 1 + int(r, 9) };
      result = applyPlayerAction(room, hinter.id, action, now);
    } else {
      const open = game.revealed.flatMap((c, i) => (c === null ? [i] : []));
      const roll = r();
      const reveals = game.log[game.log.length - 1]!.reveals.length;
      const action: PlayerAction =
        roll < 0.25
          ? { t: 'suggest', card: pick(r, open) }
          : roll < 0.4 && reveals > 0
            ? { t: 'endTurn' }
            : { t: 'reveal', card: pick(r, open) };
      result = applyPlayerAction(room, pick(r, guessers).id, action, now);
    }
    if (!result.ok) throw new Error(`illegal move at step ${step}: ${result.error}`);
    room = result.room;
    bad += leaks(room, false);
  }
  return { room, leaks: bad + leaks(room, true) };
}

/** Exactly one winner, who really won (HN-PLAY-3, -4). Returns a problem or null. */
function problem(room: Room): string | null {
  const game = room.game!;
  if (game.phase !== 'over') return 'not over';
  const { winner, endReason } = game;
  if (!winner || !endReason) return 'no winner';
  const found = (team: Team) =>
    game.map.every((kind, i) => kind !== team || game.revealed[i] !== null);
  const trapsShown = game.revealed.filter((c) => c === 'trap').length;
  if (game.revealed.some((c, i) => c !== null && c !== game.map[i])) return 'revealed wrong';
  if (endReason === 'all-found') {
    if (!found(winner) || found(otherTeam(winner)) || trapsShown !== 0) return 'bad all-found';
  } else if (trapsShown !== 1 || winner !== otherTeam(game.turn)) return 'bad trap';
  return null;
}

describe('Gate 1', () => {
  it('plays 10,000 random legal games: one winner each, and no map leaks', () => {
    let games = 0;
    let leaked = 0;
    const problems: string[] = [];
    for (let roomNo = 0; games < GAMES; roomNo++) {
      const r = createRng(roomNo + 1);
      let room = newRoom(r);
      for (let g = 0; g < GAMES_PER_ROOM && games < GAMES; g++, games++) {
        const started = startRoom(room, room.hostPlayerId, WORDS, r, 0);
        if (!started.ok) throw new Error(`start refused: ${started.error}`);
        expect(new Set(started.room.game!.words).size).toBe(started.room.game!.map.length);
        const played = play(started.room, r);
        leaked += played.leaks;
        const bad = problem(played.room);
        if (bad) problems.push(`room ${roomNo} game ${g}: ${bad}`);
        const again = rematch(played.room, played.room.hostPlayerId, r() < 0.5);
        if (!again.ok) throw new Error(`rematch refused: ${again.error}`);
        room = again.room;
      }
    }
    expect(games).toBe(GAMES);
    expect(problems).toEqual([]);
    expect(leaked).toBe(0);
  }, 300_000);
});
