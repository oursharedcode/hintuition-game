// SPDX-License-Identifier: AGPL-3.0-only
import {
  botToMove,
  clientMessage,
  createRng,
  MAX_HUMANS,
  MESSAGES_PER_SEC,
  seatOfPlayer,
  viewFor,
} from '@hintuition/shared';
import type { ClientMessage, Room, Team } from '@hintuition/shared';
import { describe, expect, it } from 'vitest';
import {
  admit,
  AWAY_MS,
  handle,
  HOST_GRACE_MS,
  newRoom,
  nextAlarm,
  onAlarm,
  ROOM_TTL_MS,
  startPractice,
  watchBots,
  watchHost,
  watchSeats,
  withAllSettings,
  withPresence,
  withRoom,
  type Context,
  type Stored,
} from './handle.ts';
import { countMessage, type Meter } from './meter.ts';
import { WORD_LISTS } from './words/index.ts';

const HOST = 'host';
const NOW = 5000;
const ctx = (): Context => ({ now: NOW, rng: createRng(1), words: WORD_LISTS.en, bots: null });
const nobody = new Set<string>();

const lobby = (): Stored => newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000);

function join(stored: Stored, id: string, online = nobody): Stored {
  const result = admit(stored, id, `h-${id}`, online);
  if (!result.ok) throw new Error(result.error);
  return result.stored;
}

function send(room: Room, playerId: string, message: ClientMessage): Room {
  const result = handle(room, playerId, message, ctx());
  if (!result.ok) throw new Error(JSON.stringify(result.error));
  return result.room;
}

const refused = (room: Room, playerId: string, message: ClientMessage) => {
  const result = handle(room, playerId, message, ctx());
  return !result.ok && result.error.t === 'error' ? result.error.code : null;
};

/** The host is blue Hinter; three more humans fill the other seats. */
function fourSeated(): Room {
  let stored = lobby();
  for (const id of ['bg', 'oh', 'og']) stored = join(stored, id);
  let room = stored.room;
  const seats = [
    [HOST, 'blue', 'hinter'],
    ['bg', 'blue', 'guesser'],
    ['oh', 'orange', 'hinter'],
    ['og', 'orange', 'guesser'],
  ] as const;
  for (const [id, team, role] of seats) {
    if (id !== HOST) room = send(room, id, { t: 'hello', name: id });
    room = send(room, id, { t: 'seat', team, role });
  }
  return room;
}

const started = (): Room => send(fourSeated(), HOST, { t: 'start' });

/** The players of the team whose turn it is. */
function turnOf(room: Room) {
  const by = (team: Team) =>
    team === 'blue' ? { hinter: HOST, guesser: 'bg' } : { hinter: 'oh', guesser: 'og' };
  const turn = room.game!.turn;
  return { ...by(turn), other: by(turn === 'blue' ? 'orange' : 'blue') };
}

const cardOf = (room: Room, kind: string) => room.game!.map.indexOf(kind as never);

describe('admit', () => {
  it('adds a new player once, keeping only the token hash outside the room', () => {
    const stored = join(lobby(), 'p2');
    expect(stored.room.players.map((p) => p.playerId)).toEqual([HOST, 'p2']);
    expect(stored.tokenHashes['p2']).toBe('h-p2');
    expect(JSON.stringify(stored.room)).not.toContain('h-p2');
    expect(admit(stored, 'p2', 'h-p2', nobody)).toEqual({ ok: true, stored, changed: false });
    expect(admit(stored, 'p2', 'h-other', nobody)).toEqual({ ok: false, error: 'bad-token' });
  });

  it('holds 12 humans, and lets a newcomer replace one who left without a seat', () => {
    let stored = lobby();
    for (let n = 1; n < MAX_HUMANS; n++) stored = join(stored, `p${n}`);
    const all = new Set(stored.room.players.map((p) => p.playerId));
    expect(admit(stored, 'late', 'h', all)).toEqual({ ok: false, error: 'room-full' });
    all.delete('p3');
    const next = join(stored, 'late', all);
    expect(next.room.players).toHaveLength(MAX_HUMANS);
    expect(next.tokenHashes['p3']).toBeUndefined();
    expect(next.tokenHashes['late']).toBe('h-late');
  });
});

describe('lobby messages', () => {
  it('seats only a named player, and renames their seat', () => {
    let room = join(lobby(), 'p2').room;
    const seat: ClientMessage = { t: 'seat', team: 'blue', role: 'guesser' };
    expect(refused(room, 'p2', seat)).toBe('no-name');
    room = send(send(room, 'p2', { t: 'hello', name: 'Ben' }), 'p2', seat);
    room = send(room, 'p2', { t: 'hello', name: 'Benny' });
    expect(room.seats[0]?.name).toBe('Benny');
    expect(send(room, 'p2', { t: 'leaveSeat' }).seats).toEqual([]);
  });

  it('keeps the host powers for the host', () => {
    const room = fourSeated();
    const hostOnly: ClientMessage[] = [
      { t: 'addBot', team: 'blue', role: 'guesser' },
      { t: 'removeBot', seatId: 'blue-guesser-1' },
      { t: 'settings', settings: { board: '5x5' } },
      { t: 'move', playerId: HOST, team: 'orange', role: 'guesser' },
      { t: 'start' },
      { t: 'rematch', swap: false },
    ];
    for (const message of hostOnly) expect(refused(room, 'bg', message)).toBe('not-host');
  });

  it('lets the host change settings, move players and manage bots', () => {
    let room = send(lobby().room, HOST, { t: 'addBot', team: 'blue', role: 'hinter' });
    room = send(room, HOST, { t: 'removeBot', seatId: 'blue-hinter-1' });
    room = send(room, HOST, { t: 'settings', settings: { board: '5x5', guessSec: 60 } });
    expect(room.settings).toMatchObject({ board: '5x5', guessSec: 60, hintSec: 0 });
    room = send(room, HOST, { t: 'move', playerId: HOST, team: 'orange', role: 'guesser' });
    expect(room.seats).toMatchObject([{ team: 'orange', role: 'guesser', name: 'Ana' }]);
    expect(room.lastActivity).toBe(NOW);
  });

  it('renames seated bots when the level changes', () => {
    let room = send(lobby().room, HOST, { t: 'addBot', team: 'blue', role: 'hinter' });
    room = send(room, HOST, { t: 'settings', settings: { botLevel: 'hard' } });
    expect(room.seats[0]?.name).toBe('Bot · Hard');
  });

  it('returns the same room when nothing changes', () => {
    for (const settings of [{}, { board: '4x5' as const, botLevel: 'normal' as const }]) {
      const result = handle(lobby().room, HOST, { t: 'settings', settings }, ctx());
      expect(result.ok && result.room.lastActivity).toBe(1000);
    }
    const themes: ClientMessage = { t: 'settings', settings: { themes: ['food', 'home'] } };
    const chosen = send(lobby().room, HOST, themes);
    const again = handle(chosen, HOST, themes, ctx());
    expect(again.ok && again.room).toBe(chosen);
    const room = lobby().room;
    const same = handle(room, HOST, { t: 'hello', name: 'Ana' }, ctx());
    expect(same.ok && same.room).toBe(room);
  });
});

describe('practice with bots (HN-ROOM-4)', () => {
  it.each(['hinter', 'guesser'] as const)(
    'starts a new room’s game with its host as a %s on Blue and three bots',
    (role) => {
      const room = startPractice(lobby().room, { role, level: 'hard' }, ctx());
      expect(room.game!.phase).toBe('hint');
      expect(room.usedWords).toEqual(room.game!.words);
      expect(room.settings.botLevel).toBe('hard');
      const host = { team: 'blue', role, kind: 'human', playerId: HOST, name: 'Ana' };
      const bot = { kind: 'bot', name: 'Bot · Hard' };
      expect(room.seats).toMatchObject([
        host,
        { ...bot, team: 'blue', role: role === 'hinter' ? 'guesser' : 'hinter' },
        { ...bot, team: 'orange', role: 'hinter' },
        { ...bot, team: 'orange', role: 'guesser' },
      ]);
    },
  );

  it('never starts where the lobby would refuse it', () => {
    // French words have no bots yet.
    const french = newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000, 'fr').room;
    const start = () => startPractice(french, { role: 'hinter', level: 'easy' }, ctx());
    expect(start).toThrow('addBot');
  });
});

describe('game messages', () => {
  it('starts, hints, suggests, reveals, ends the turn and rematches', () => {
    let room = started();
    expect(room.usedWords).toEqual(room.game!.words);
    const { hinter, guesser, other } = turnOf(room);
    const mine = cardOf(room, room.game!.turn);

    const hint: ClientMessage = { t: 'hint', word: ' zzyzx ', count: 2 };
    expect(refused(room, guesser, hint)).toBe('wrong-role');
    expect(refused(room, other.hinter, hint)).toBe('not-your-team');
    room = send(room, hinter, hint);
    expect(room.game!.hint?.word).toBe('zzyzx');

    room = send(room, guesser, { t: 'suggest', card: mine });
    expect(Object.keys(room.game!.suggestions)).toEqual([String(mine)]);
    expect(refused(room, guesser, { t: 'endTurn' })).toBe('no-reveal-yet');
    room = send(room, guesser, { t: 'reveal', card: mine });
    room = send(room, guesser, { t: 'endTurn' });
    expect(room.game!.turn).not.toBe(started().game!.turn);

    expect(refused(room, HOST, { t: 'rematch', swap: false })).toBe('not-over');
    const next = turnOf(room);
    room = send(room, next.hinter, hint);
    room = send(room, next.guesser, { t: 'reveal', card: cardOf(room, 'trap') });
    expect(room.game!.phase).toBe('over');
    expect(send(room, HOST, { t: 'rematch', swap: true }).game).toBeUndefined();
  });

  it('names the card a refused hint clashes with', () => {
    const room = started();
    const word = room.game!.words[3]!;
    const result = handle(room, turnOf(room).hinter, { t: 'hint', word, count: 1 }, ctx());
    expect(result).toMatchObject({ ok: false, error: { code: 'same-as-card', card: 3 } });
  });

  it('refuses moves with no game or seat, and lobby changes during a game', () => {
    expect(refused(lobby().room, HOST, { t: 'endTurn' })).toBe('no-game');
    const room = join({ room: started(), tokenHashes: {} }, 'watcher').room;
    expect(refused(room, 'watcher', { t: 'reveal', card: 0 })).toBe('not-seated');
    expect(refused(room, HOST, { t: 'settings', settings: {} })).toBe('game-running');
    expect(refused(room, HOST, { t: 'start' })).toBe('game-running');
  });

  it('never sends a Guesser or Board screen the map or a token hash', () => {
    const stored = join(lobby(), 'p2');
    const room = withPresence(started(), new Set([HOST, 'bg']), 1);
    for (const viewer of [
      { kind: 'player', playerId: 'bg' } as const,
      { kind: 'board' } as const,
    ]) {
      const view = viewFor(room, viewer);
      expect(view.game!.map.every((kind) => kind === null)).toBe(true);
    }
    expect(JSON.stringify(viewFor(stored.room, { kind: 'board' }))).not.toContain('h-p');
  });
});

describe('alarms', () => {
  /** A game started at NOW with 60 s to hint and 90 s to guess. */
  const timed = (): Room => {
    const room = send(fourSeated(), HOST, {
      t: 'settings',
      settings: { hintSec: 60, guessSec: 90 },
    });
    return send(room, HOST, { t: 'start' });
  };

  function fire(room: Room, now: number): Room | 'expire' {
    const fired = onAlarm({ ...lobby(), room }, nobody, now, null);
    return fired.t === 'expire' ? 'expire' : fired.stored.room;
  }

  it('closes a lobby 2 h after its last activity, and not before', () => {
    const room = lobby().room;
    expect(nextAlarm({ room })).toBe(1000 + ROOM_TTL_MS);
    expect(fire(room, 1000 + ROOM_TTL_MS - 1)).toBe(room);
    expect(fire(room, 1000 + ROOM_TTL_MS)).toBe('expire');
  });

  it('passes the turn when the hint time runs out, without counting it as activity', () => {
    const room = timed();
    const { turn } = room.game!;
    expect(nextAlarm({ room })).toBe(NOW + 60_000);
    expect(fire(room, NOW + 59_999)).toBe(room);
    const next = fire(room, NOW + 60_000) as Room;
    expect(next.game).toMatchObject({ phase: 'hint', timerEndsAt: NOW + 120_000 });
    expect(next.game!.turn).not.toBe(turn);
    expect(next.lastActivity).toBe(NOW);
  });

  it('ends the turn when the guess time runs out', () => {
    let room = timed();
    room = send(room, turnOf(room).hinter, { t: 'hint', word: 'zzyzx', count: 1 });
    expect(nextAlarm({ room })).toBe(NOW + 90_000);
    const next = fire(room, NOW + 90_000) as Room;
    expect(next.game).toMatchObject({ phase: 'hint', revealsLeft: 0 });
    expect(next.game!.turn).not.toBe(room.game!.turn);
  });

  it('closes a timed game nobody plays, with expiry ahead of a due timer', () => {
    let room = timed();
    let alarms = 0;
    for (;;) {
      const fired = fire(room, nextAlarm({ room }));
      alarms++;
      if (fired === 'expire') break;
      room = fired;
    }
    // 119 hint timeouts a minute apart, then expiry at the 120th minute.
    expect(alarms).toBe(ROOM_TTL_MS / 60_000);
  });

  it('keeps only expiry once the game is over', () => {
    let room = timed();
    const { hinter, guesser } = turnOf(room);
    room = send(room, hinter, { t: 'hint', word: 'zzyzx', count: 1 });
    room = send(room, guesser, { t: 'reveal', card: cardOf(room, 'trap') });
    expect(nextAlarm({ room })).toBe(NOW + ROOM_TTL_MS);
  });
});

describe('kick', () => {
  const kick = (playerId: string): ClientMessage => ({ t: 'kick', playerId });

  it('is the host’s alone, and never of the host', () => {
    const room = fourSeated();
    expect(refused(room, 'bg', kick('oh'))).toBe('not-host');
    expect(refused(room, HOST, kick(HOST))).toBe('is-host');
    expect(refused(room, HOST, kick('nobody'))).toBe('no-such-player');
  });

  it('removes the player, their seat and their token in the lobby', () => {
    const stored = { ...lobby(), room: fourSeated() };
    stored.tokenHashes = Object.fromEntries(stored.room.players.map((p) => [p.playerId, 'h']));
    const room = send(stored.room, HOST, kick('oh'));
    expect(room.players.map((p) => p.playerId)).toEqual([HOST, 'bg', 'og']);
    expect(room.seats.some((s) => s.playerId === 'oh')).toBe(false);
    expect(room.lastActivity).toBe(NOW);
    expect(Object.keys(withRoom(stored, room).tokenHashes)).toEqual([HOST, 'bg', 'og']);
  });

  it('leaves seated players alone during a game, but not once it is over', () => {
    let stored = { ...lobby(), room: started() };
    stored = join(stored, 'watcher');
    let room = stored.room;
    expect(refused(room, HOST, kick('og'))).toBe('game-running');
    room = send(room, HOST, kick('watcher'));
    expect(room.players).toHaveLength(4);

    const { hinter, guesser } = turnOf(room);
    room = send(room, hinter, { t: 'hint', word: 'zzyzx', count: 1 });
    room = send(room, guesser, { t: 'reveal', card: cardOf(room, 'trap') });
    room = send(room, HOST, kick('og'));
    expect(room.seats).toHaveLength(3);
  });
});

describe('host hand-over', () => {
  /** Four seated players, then 'late' joins with no seat. The host has dropped. */
  function hostGone(): Stored {
    const stored = join({ ...lobby(), room: fourSeated() }, 'late');
    return { ...stored, room: send(stored.room, 'late', { t: 'hello', name: 'late' }) };
  }
  const online = (...ids: string[]) => new Set(ids);

  it('starts a 30 s clock when the host is offline, and stops it when they are back', () => {
    const left = watchHost(hostGone(), online('og'), NOW);
    expect(left.hostLeftAt).toBe(NOW);
    expect(nextAlarm(left)).toBe(NOW + HOST_GRACE_MS);
    expect(watchHost(left, online('og'), NOW + HOST_GRACE_MS - 1)).toBe(left);
    const back = watchHost(left, online(HOST, 'og'), NOW + 1000);
    expect(back).not.toHaveProperty('hostLeftAt');
    expect(back.room.hostPlayerId).toBe(HOST);
    expect(watchHost(back, online(HOST), NOW + 2000)).toBe(back);
  });

  it('hands over to the earliest joiner online and named, seated or not', () => {
    const left = watchHost(hostGone(), online('late', 'oh'), NOW);
    const next = watchHost(left, online('late', 'oh'), NOW + HOST_GRACE_MS);
    expect(next.room.hostPlayerId).toBe('oh');
    expect(next).not.toHaveProperty('hostLeftAt');
    expect(next.room.lastActivity).toBe(left.room.lastActivity);
    // The old host comes back as a player.
    expect(watchHost(next, online(HOST, 'oh'), NOW + 40_000)).toBe(next);
    // Only a player with no seat is online: they take over.
    const late = watchHost(left, online('late'), NOW + HOST_GRACE_MS);
    expect(late.room.hostPlayerId).toBe('late');
  });

  it('skips players with no name, and waits again when nobody can take over', () => {
    let stored = join(hostGone(), 'anon');
    stored = watchHost(stored, online('anon'), NOW);
    const stopped = watchHost(stored, online('anon'), NOW + HOST_GRACE_MS);
    expect(stopped.room.hostPlayerId).toBe(HOST);
    expect(stopped).not.toHaveProperty('hostLeftAt');
    expect(nextAlarm(stopped)).toBe(stopped.room.lastActivity + ROOM_TTL_MS);
    // The next event starts the clock again.
    const again = watchHost(stopped, online('anon', 'bg'), NOW + 50_000);
    expect(again.hostLeftAt).toBe(NOW + 50_000);
  });

  it('keeps the clock when a new player joins', () => {
    const left = watchHost(hostGone(), online(), NOW);
    expect(join(left, 'new').hostLeftAt).toBe(NOW);
  });
});

describe('a seat left for 60 s (HN-ROOM-6)', () => {
  const ALL = [HOST, 'bg', 'oh', 'og'];
  const online = (...ids: string[]) => new Set(ids);
  const allBut = (id: string) => online(...ALL.filter((other) => other !== id));
  const takeover = (room: Room, playerId: string): ClientMessage => ({
    t: 'botTakeover',
    seatId: seatOfPlayer(room, playerId)!.id,
  });
  /** The room once this player has been offline for 60 s. */
  function left(room: Room, id: string): Stored {
    const going = watchSeats({ ...lobby(), room }, allBut(id), NOW);
    return watchSeats(going, allBut(id), NOW + AWAY_MS);
  }

  it('is marked away after a 60 s clock, which the player’s return stops', () => {
    // 'late' has no seat, so nobody waits for them.
    const stored = join({ ...lobby(), room: started() }, 'late');
    expect(watchSeats(stored, online(...ALL), NOW)).toBe(stored);
    const going = watchSeats(stored, allBut('og'), NOW);
    expect(going.leftAt).toEqual({ og: NOW });
    expect(going.room).toBe(stored.room);
    expect(nextAlarm(going)).toBe(NOW + AWAY_MS);
    expect(watchSeats(going, allBut('og'), NOW + AWAY_MS - 1)).toBe(going);
    expect(watchSeats(going, online(...ALL), NOW + 1000)).toEqual(stored);

    const gone = watchSeats(going, allBut('og'), NOW + AWAY_MS);
    expect(gone).not.toHaveProperty('leftAt');
    expect(seatOfPlayer(gone.room, 'og')).toMatchObject({ away: true });
    expect(gone.room.seats.filter((s) => s.away)).toHaveLength(1);
    // Not activity, and no clock is left to fire again.
    expect(gone.room.lastActivity).toBe(stored.room.lastActivity);
    expect(nextAlarm(gone)).toBe(stored.room.lastActivity + ROOM_TTL_MS);
    expect(watchSeats(gone, allBut('og'), NOW + 2 * AWAY_MS)).toBe(gone);
    expect(watchSeats(gone, online(...ALL), NOW + 2 * AWAY_MS)).toEqual(stored);
  });

  it('runs one clock for each player, in the lobby too, and none for a seat given up', () => {
    const stored: Stored = { ...lobby(), room: fourSeated() };
    let going = watchSeats(stored, online(HOST, 'bg', 'oh'), NOW);
    going = watchSeats(going, online(HOST, 'bg'), NOW + 20_000);
    expect(going.leftAt).toEqual({ og: NOW, oh: NOW + 20_000 });
    expect(nextAlarm(going)).toBe(NOW + AWAY_MS);
    const first = watchSeats(going, online(HOST, 'bg'), NOW + AWAY_MS);
    expect(first.leftAt).toEqual({ oh: NOW + 20_000 });
    expect(first.room.seats.map((s) => s.away)).toEqual([undefined, undefined, undefined, true]);
    expect(nextAlarm(first)).toBe(NOW + 20_000 + AWAY_MS);
    // The host removes the other one: their clock goes with their seat.
    const room = send(first.room, HOST, { t: 'kick', playerId: 'oh' });
    expect(watchSeats({ ...first, room }, online(HOST, 'bg'), NOW + AWAY_MS)).not.toHaveProperty(
      'leftAt',
    );
  });

  it('goes to a bot when the host says so, and only then', () => {
    const { room } = left(started(), 'og');
    expect(refused(room, 'bg', takeover(room, 'og'))).toBe('not-host');
    expect(refused(room, HOST, takeover(room, 'oh'))).toBe('not-away');
    expect(refused(left(fourSeated(), 'og').room, HOST, takeover(room, 'og'))).toBe('no-game');
    const taken = send(room, HOST, takeover(room, 'og'));
    expect(seatOfPlayer(taken, 'og')).toMatchObject({ name: 'og', away: true, byBot: true });
    expect(taken.lastActivity).toBe(NOW);
    expect(refused(taken, HOST, takeover(room, 'og'))).toBe('not-a-person');
  });

  it('is played by the bot until its player is back, who never saw the map', () => {
    const first = started();
    const { hinter, guesser } = turnOf(first);
    const stored = left(first, guesser);
    let room = send(stored.room, HOST, takeover(stored.room, guesser));
    // A person gives the hint, and then the bot in the Guesser's seat is to move.
    expect(botToMove(room)).toBeUndefined();
    room = send(room, hinter, { t: 'hint', word: 'zzyzx', count: 1 });
    expect(botToMove(room)).toBe(seatOfPlayer(room, guesser));
    const hinted = { ...stored, room };
    const waiting = watchBots(
      stored,
      watchSeats(hinted, allBut(guesser), NOW),
      allBut(guesser),
      NOW,
      createRng(1),
    );
    expect(waiting.botMoveAt).toBeGreaterThan(NOW);

    const back = watchSeats(waiting, online(...ALL), NOW + 1000);
    const seat = seatOfPlayer(back.room, guesser)!;
    expect(seat).not.toHaveProperty('away');
    expect(seat).not.toHaveProperty('byBot');
    expect(back.room.lastActivity).toBe(NOW);
    expect(watchBots(waiting, back, online(...ALL), NOW + 1000, createRng(1))).not.toHaveProperty(
      'botMoveAt',
    );
    for (const held of [room, back.room]) {
      const view = viewFor(held, { kind: 'player', playerId: guesser });
      expect(view.game!.map.every((kind) => kind === null)).toBe(true);
    }
    // The seat is theirs again: they reveal the card themselves.
    expect(send(back.room, guesser, { t: 'reveal', card: 0 }).game!.revealed[0]).not.toBeNull();
  });

  it('stays with the bot through a rematch, unless the new words have no bots', () => {
    const first = started();
    const { other } = turnOf(first);
    const stored = left(first, other.guesser);
    let room = send(stored.room, HOST, takeover(stored.room, other.guesser));
    const { hinter, guesser } = turnOf(room);
    room = send(room, hinter, { t: 'hint', word: 'zzyzx', count: 1 });
    room = send(room, guesser, { t: 'reveal', card: cardOf(room, 'trap') });
    room = send(room, HOST, { t: 'rematch', swap: false });
    expect(seatOfPlayer(room, other.guesser)).toMatchObject({ away: true, byBot: true });
    // The next game starts with the bot in the seat.
    expect(seatOfPlayer(send(room, HOST, { t: 'start' }), other.guesser)!.byBot).toBe(true);

    // Russian words have bots too (T-7.3), and French ones have none yet.
    const russian = send(room, HOST, { t: 'settings', settings: { lang: 'ru' } });
    expect(seatOfPlayer(russian, other.guesser)).toMatchObject({ away: true, byBot: true });
    const french = send(room, HOST, { t: 'settings', settings: { lang: 'fr' } });
    const seat = seatOfPlayer(french, other.guesser)!;
    expect(seat).toMatchObject({ away: true });
    expect(seat).not.toHaveProperty('byBot');
    expect(french.seats).toHaveLength(4);
  });

  it('can be the old host’s, once someone else is host', () => {
    let stored: Stored = { ...lobby(), room: started() };
    const here = allBut(HOST);
    stored = watchSeats(watchHost(stored, here, NOW), here, NOW);
    expect(nextAlarm(stored)).toBe(NOW + HOST_GRACE_MS);
    stored = watchSeats(watchHost(stored, here, NOW + HOST_GRACE_MS), here, NOW + HOST_GRACE_MS);
    expect(stored.room.hostPlayerId).toBe('bg');
    expect(nextAlarm(stored)).toBe(NOW + AWAY_MS);
    stored = watchSeats(stored, here, NOW + AWAY_MS);
    const room = send(stored.room, 'bg', takeover(stored.room, HOST));
    expect(seatOfPlayer(room, HOST)).toMatchObject({ role: 'hinter', byBot: true });
  });
});

describe('withPresence', () => {
  it('reads connected from the live sockets', () => {
    const room = withPresence(fourSeated(), new Set(['bg']), 2);
    expect(room.boardScreens).toBe(2);
    expect(room.players.map((p) => p.connected)).toEqual([false, true, false, false]);
    expect(room.seats.map((s) => s.connected)).toEqual([false, true, false, false]);
  });
});

describe('words', () => {
  it('starts a new room in the word language it is given, or English', () => {
    expect(newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000, 'ru').room.settings.lang).toBe('ru');
    expect(lobby().room.settings.lang).toBe('en');
  });

  it('deals a Russian board from the Russian list', () => {
    const room = send(fourSeated(), HOST, { t: 'settings', settings: { lang: 'ru' } });
    const game = handle(room, HOST, { t: 'start' }, { ...ctx(), words: WORD_LISTS.ru });
    expect(game.ok && game.room.game!.words.every((w) => WORD_LISTS.ru.words.includes(w))).toBe(
      true,
    );
  });

  it('deals a board from the two themes the host picked (HN-PLAY-9)', () => {
    const settings = { themes: ['animals', 'plants'], difficulty: 'hard' } as const;
    const change = { t: 'settings', settings: { ...settings, themes: [...settings.themes] } };
    const room = send(fourSeated(), HOST, change as ClientMessage);
    expect(room.settings).toMatchObject(settings);
    const { animals, plants } = WORD_LISTS.en.themes;
    const { words } = send(room, HOST, { t: 'start' }).game!;
    expect(words.every((w) => animals!.includes(w) || plants!.includes(w))).toBe(true);
  });

  it('lets the host switch Christmas 2026 on in the lobby, and everyone sees it (D-29)', () => {
    expect(lobby().room.settings.christmas).toBe(false);
    const room = send(fourSeated(), HOST, { t: 'settings', settings: { christmas: true } });
    expect(room.settings.christmas).toBe(true);
    expect(refused(room, 'bg', { t: 'settings', settings: { christmas: false } })).toBe('not-host');
    const game = send(room, HOST, { t: 'start' });
    expect(refused(game, HOST, { t: 'settings', settings: { christmas: false } })).toBe(
      'game-running',
    );
  });
});

describe('withAllSettings', () => {
  it('gives a room saved before a setting existed that setting’s default', () => {
    const stored = newRoom('BCDFG', HOST, 'Ana', 'h-host', 1000, 'ru');
    const { themes, difficulty, christmas, ...older } = {
      ...stored.room.settings,
      hintSec: 60 as const,
    };
    const old = { ...stored, room: { ...stored.room, settings: older } } as Stored;
    expect(withAllSettings(old).room.settings).toEqual({ ...older, themes, difficulty, christmas });
    expect(christmas).toBe(false);
    expect(old.room.settings).toEqual(older);
  });

  it('returns a complete room as it is, so nothing is written', () => {
    const stored = lobby();
    expect(withAllSettings(stored)).toBe(stored);
  });
});

describe('clientMessage', () => {
  it('rejects unknown types, extra-large counts and bad settings', () => {
    const ok = (value: unknown) => clientMessage.safeParse(value).success;
    expect(ok({ t: 'hint', word: 'river', count: 2 })).toBe(true);
    expect(ok({ t: 'botTakeover', seatId: 'bh' })).toBe(true);
    expect(ok({ t: 'botTakeover' })).toBe(false);
    expect(ok({ t: 'takeSeatOver', seatId: 'bh' })).toBe(false);
    expect(ok({ t: 'kick', playerId: HOST })).toBe(false);
    expect(ok({ t: 'kick', playerId: '0b6f1e9c-3c8a-4f7e-9a51-2d4c6b8e0f13' })).toBe(true);
    expect(ok({ t: 'settings', settings: { hintSec: 30 } })).toBe(false);
    expect(ok({ t: 'settings', settings: { christmas: true } })).toBe(true);
    expect(ok({ t: 'settings', settings: { christmas: 'yes' } })).toBe(false);
    expect(ok({ t: 'reveal', card: -1 })).toBe(false);
    expect(ok({ t: 'hello', name: '' })).toBe(false);
  });
});

describe('countMessage', () => {
  it('allows 20 a second, flags the first refusal, and resets', () => {
    let meter: Meter | undefined;
    const at = (now: number) => {
      const counted = countMessage(meter, now);
      meter = counted.meter;
      return counted;
    };
    for (let n = 0; n < MESSAGES_PER_SEC; n++) expect(at(0).ok).toBe(true);
    expect(at(999)).toMatchObject({ ok: false, first: true });
    expect(at(999)).toMatchObject({ ok: false, first: false });
    expect(at(1000).ok).toBe(true);
  });
});
