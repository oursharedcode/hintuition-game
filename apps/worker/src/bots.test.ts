// SPDX-License-Identifier: AGPL-3.0-only
//
// The bots' part in a room (BOTS §5): their clock, their moves and the warning to a Hinter. The
// word data is the real one; storage, sockets and whole games are in `room.test.ts`.

import { createRng, viewFor } from '@hintuition/shared';
import type { BotData, ClientMessage, Game, Role, Room, Seat, Team } from '@hintuition/shared';
import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it } from 'vitest';
import { botAction, botWait, readBotData } from './bots.ts';
import {
  BOT_RETRY_MS,
  botDue,
  handle,
  newRoom,
  nextAlarm,
  onAlarm,
  ROOM_TTL_MS,
  watchBots,
  type Stored,
} from './handle.ts';
import { WORD_LISTS } from './words/index.ts';

const HOST = 'host';
const NOW = 5000;
const here = new Set([HOST]);
const nobody = new Set<string>();
/** The shortest wait, and just short of the longest one. */
const SOON = () => 0;
const LATE = () => 0.9999;

let bots: BotData;
beforeAll(async () => {
  bots = await readBotData(env.ASSETS, 'en');
});

const attempt = (room: Room, message: ClientMessage, data: BotData | null = bots) =>
  handle(room, HOST, message, { now: NOW, rng: createRng(1), words: WORD_LISTS.en, bots: data });

function send(room: Room, message: ClientMessage): Room {
  const result = attempt(room, message);
  if (!result.ok) throw new Error(JSON.stringify(result.error));
  return result.room;
}

/**
 * A game that has just started: the host in this seat and bots in the other three. `first` has
 * the first turn. No clock runs yet.
 */
function playing(team: Team, role: Role, first: Team, hintSec: 0 | 60 = 0): Stored {
  const stored = newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000);
  let room = send(stored.room, { t: 'settings', settings: { hintSec } });
  room = send(room, { t: 'seat', team, role });
  for (const t of ['blue', 'orange'] as const) {
    for (const r of ['hinter', 'guesser'] as const) {
      if (t !== team || r !== role) room = send(room, { t: 'addBot', team: t, role: r });
    }
  }
  room = send(room, { t: 'start' });
  return { ...stored, room: { ...room, game: { ...room.game!, turn: first } } };
}

/** The same game with these hints given; the last one is being guessed. */
function guessing(stored: Stored, ...hints: Game['log']): Stored {
  const { word, count } = hints.at(-1)!;
  const hint = { word, count, seatId: 'blue-hinter-1' };
  const game: Game = {
    ...stored.room.game!,
    phase: 'guess',
    hint,
    revealsLeft: count + 1,
    log: hints,
  };
  return { ...stored, room: { ...stored.room, game } };
}
const said = (word: string, count = 1, reveals: number[] = []): Game['log'][number] => ({
  team: 'blue',
  word,
  count,
  reveals,
});

/** What the alarm makes of the room, when it does not close it. */
function fire(stored: Stored, now: number, online = here, data: BotData | null = bots): Stored {
  const fired = onAlarm(stored, online, now, data);
  if (fired.t === 'expire') throw new Error('expired');
  return fired.stored;
}

describe('the word data', () => {
  it('is read from the Worker’s own files', () => {
    expect(bots.lang).toBe('en');
    expect(bots.words.length).toBeGreaterThan(10_000);
  });

  it('is an error for a language that has none', async () => {
    await expect(readBotData(env.ASSETS, 'xx')).rejects.toThrow('answers 404');
  });
});

describe('how long a bot waits (HN-BOT-5)', () => {
  const lobby = playing('blue', 'hinter', 'blue');
  const wait = (stored: Stored) => [
    botWait(stored.room.game!, SOON),
    botWait(stored.room.game!, LATE),
  ];

  it('2–4 s for a hint, 3–4 s for its first card and 1–2 s for the next ones', () => {
    expect(wait(lobby)).toEqual([2000, 4000]);
    expect(wait(guessing(lobby, said('fruit', 2)))).toEqual([3000, 4000]);
    expect(wait(guessing(lobby, said('fruit', 2, [4])))).toEqual([1000, 2000]);
    // The cards of an earlier hint do not count.
    expect(wait(guessing(lobby, said('tool', 1, [4]), said('fruit', 2)))).toEqual([3000, 4000]);
  });
});

describe('what a bot does', () => {
  it('gives a hint and the cards it means, or opens a card', () => {
    const { game } = playing('blue', 'guesser', 'blue').room;
    const hint = botAction(game!, 'normal', bots);
    if (hint.t !== 'hint') throw new Error('no hint');
    expect(hint.intended).toHaveLength(hint.count);
    expect(hint.intended!.every((card) => game!.map[card] === 'blue')).toBe(true);

    const guess = botAction(
      guessing(playing('blue', 'hinter', 'blue'), said(hint.word, hint.count)).room.game!,
      'normal',
      bots,
    );
    expect(guess.t).toBe('reveal');
  });

  it('passes when there is no word left to say', () => {
    const { game } = playing('blue', 'guesser', 'blue').room;
    const log = bots.words.map((word) => said(word));
    expect(botAction({ ...game!, log }, 'normal', bots)).toEqual({ t: 'pass' });
  });
});

describe('the bots’ clock', () => {
  const start = (stored: Stored, online = here, now = NOW) =>
    watchBots(stored, stored, online, now, SOON);

  it('starts when a bot is to move, and is one of the times of the room’s alarm', () => {
    const waiting = start(playing('blue', 'guesser', 'blue'));
    expect(waiting.botMoveAt).toBe(NOW + 2000);
    expect(nextAlarm(waiting)).toBe(NOW + 2000);
    // Never in the room itself, so no view can show it.
    expect(waiting.room).not.toHaveProperty('botMoveAt');
  });

  it('does not run on a person’s turn, in the lobby, or after the game', () => {
    const mine = playing('blue', 'hinter', 'blue');
    expect(start(mine)).toBe(mine);
    const waiting = start(playing('blue', 'guesser', 'blue'));
    const { game, ...lobby } = waiting.room;
    const over: Room = { ...lobby, game: { ...game!, phase: 'over' } };
    for (const room of [lobby, over, mine.room]) {
      const next = watchBots(waiting, { ...waiting, room }, here, NOW, SOON);
      expect(next).not.toHaveProperty('botMoveAt');
      expect(nextAlarm(next)).toBe(room.lastActivity + ROOM_TTL_MS);
    }
  });

  it('goes on through a change outside the game, and starts again when the game moves', () => {
    const waiting = start(playing('blue', 'guesser', 'blue'));
    const renamed = { ...waiting, room: send(waiting.room, { t: 'hello', name: 'Bea' }) };
    expect(renamed.room.players[0]!.name).toBe('Bea');
    expect(watchBots(waiting, renamed, here, NOW + 1000, SOON)).toBe(renamed);

    const passed = {
      ...waiting,
      room: { ...waiting.room, game: { ...waiting.room.game!, turn: 'orange' as const } },
    };
    const again = watchBots(waiting, passed, here, NOW + 1000, SOON);
    expect(again.botMoveAt).toBe(NOW + 3000);
  });

  it('stops when the last player leaves, and starts again when one is back', () => {
    const waiting = start(playing('blue', 'guesser', 'blue'));
    const alone = start(waiting, nobody);
    expect(alone).not.toHaveProperty('botMoveAt');
    expect(start(alone, nobody)).toBe(alone);
    expect(start(alone, here, NOW + 60_000).botMoveAt).toBe(NOW + 62_000);
  });
});

describe('a bot’s move on the alarm', () => {
  /** The host guesses for blue; the blue Hinter is a bot and moves at NOW. */
  const due = (hintSec: 0 | 60 = 0): Stored => ({
    ...playing('blue', 'guesser', 'blue', hintSec),
    botMoveAt: NOW,
  });

  it('comes when its time is up, not before, and is not activity', () => {
    const stored = due();
    expect(botDue(stored, here, NOW - 1)).toBe(false);
    expect(fire(stored, NOW - 1)).toBe(stored);
    expect(botDue(stored, here, NOW)).toBe(true);
    const { room } = fire(stored, NOW);
    expect(room.game).toMatchObject({ phase: 'guess', turn: 'blue' });
    expect(room.game!.log).toHaveLength(1);
    expect(room.game!.hint!.seatId).toBe('blue-hinter-1');
    expect(room.lastActivity).toBe(stored.room.lastActivity);
  });

  it('keeps the cards it means from everyone until the game is over (HN-BOT-8)', () => {
    const { room } = fire(due(), NOW);
    const { intended, count } = room.game!.log[0]!;
    expect(intended).toHaveLength(count);
    const over: Room = { ...room, game: { ...room.game!, phase: 'over' } };
    // As if each seat were the host's, a Hinter of either team too; then a Board screen.
    const seats = room.seats.map((s): Seat => ({ ...s, kind: 'human', playerId: s.id }));
    const viewers = [
      ...seats.map((s) => ({ kind: 'player', playerId: s.id }) as const),
      { kind: 'board' } as const,
    ];
    for (const viewer of viewers) {
      const seen = (r: Room) => viewFor({ ...r, seats }, viewer).game!.log[0]!;
      expect(seen(room)).not.toHaveProperty('intended');
      expect(seen(over).intended).toEqual(intended);
    }
  });

  it('opens one card at a time', () => {
    const stored = guessing(playing('blue', 'hinter', 'blue'), said('animal', 3));
    const { room } = fire({ ...stored, botMoveAt: NOW }, NOW);
    expect(room.game!.revealed.filter((kind) => kind !== null)).toHaveLength(1);
  });

  it('waits while no player is online', () => {
    const stored = due();
    expect(botDue(stored, nobody, NOW)).toBe(false);
    expect(fire(stored, NOW, nobody)).toBe(stored);
  });

  it('comes too late when the turn timer has run out', () => {
    const stored = due(60);
    const { room } = fire(stored, NOW + 60_000);
    expect(room.game).toMatchObject({ phase: 'hint', turn: 'orange', log: [] });
  });

  it('is tried again later without the word data, or when the rules refuse it', () => {
    const stored = due();
    expect(fire(stored, NOW, here, null)).toEqual({ ...stored, botMoveAt: NOW + BOT_RETRY_MS });
    // Here the host must give the hint, so a bot's is refused.
    const mine = { ...playing('blue', 'hinter', 'blue'), botMoveAt: NOW };
    expect(fire(mine, NOW)).toEqual({ ...mine, botMoveAt: NOW + BOT_RETRY_MS });
  });

  it('comes after expiry', () => {
    const stored = due();
    expect(onAlarm(stored, here, stored.room.lastActivity + ROOM_TTL_MS, bots)).toEqual({
      t: 'expire',
    });
  });
});

describe('a person’s hint to a bot (HN-BOT-7)', () => {
  const unknown = { t: 'hint', word: ' zzyzx ', count: 1 } as const;
  const mine = () => playing('blue', 'hinter', 'blue').room;

  it('is held back when the bot does not know the word, unless it is sent anyway', () => {
    const room = mine();
    expect(attempt(room, unknown)).toEqual({
      ok: false,
      error: { t: 'hintWarning', word: 'zzyzx' },
    });
    expect(send(room, { ...unknown, force: true }).game).toMatchObject({
      phase: 'guess',
      hint: { word: 'zzyzx' },
    });
    expect(attempt(room, { ...unknown, force: false }).ok).toBe(false);
  });

  it('is given at once when the bot knows the word, or cannot be asked', () => {
    // The bots have this word in its simple form.
    expect(send(mine(), { t: 'hint', word: 'Kindnesses', count: 1 }).game!.phase).toBe('guess');
    expect(attempt(mine(), unknown, null).ok).toBe(true);
  });

  it('meets the rules first, and those have the last word', () => {
    const room = mine();
    const card = { t: 'hint', word: room.game!.words[3]!, count: 1 } as const;
    expect(attempt(room, card)).toMatchObject({ error: { t: 'error', code: 'same-as-card' } });
    expect(attempt(room, { ...card, force: true })).toMatchObject({ error: { t: 'error' } });
  });

  it('is nobody’s to hold back when people guess it', () => {
    let room = newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000).room;
    const mate = { playerId: 'mate', name: 'Bo', connected: true };
    room = { ...room, players: [...room.players, mate] };
    room = send(room, { t: 'seat', team: 'blue', role: 'hinter' });
    room = send(room, { t: 'move', playerId: 'mate', team: 'blue', role: 'guesser' });
    room = send(room, { t: 'addBot', team: 'orange', role: 'hinter' });
    room = send(room, { t: 'addBot', team: 'orange', role: 'guesser' });
    room = send(room, { t: 'start' });
    room = { ...room, game: { ...room.game!, turn: 'blue' } };
    expect(send(room, unknown).game!.hint!.word).toBe('zzyzx');
  });
});

describe('bots in the lobby (HN-I18N-4)', () => {
  const lobby = () => newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000).room;

  it('leave when the word language changes to one without bots, and cannot be added there', () => {
    let room = send(lobby(), { t: 'seat', team: 'blue', role: 'hinter' });
    room = send(room, { t: 'addBot', team: 'blue', role: 'guesser' });
    room = send(room, { t: 'addBot', team: 'orange', role: 'hinter' });
    room = send(room, { t: 'settings', settings: { lang: 'de' } });
    expect(room.settings.lang).toBe('de');
    expect(room.seats).toMatchObject([{ id: 'blue-hinter-1', kind: 'human' }]);
    expect(attempt(room, { t: 'addBot', team: 'orange', role: 'hinter' })).toMatchObject({
      error: { t: 'error', code: 'no-bots' },
    });
    // Back in English they can be added again; nobody comes back by themselves.
    room = send(room, { t: 'settings', settings: { lang: 'en' } });
    expect(room.seats).toHaveLength(1);
    expect(send(room, { t: 'addBot', team: 'orange', role: 'hinter' }).seats).toHaveLength(2);
  });
});
