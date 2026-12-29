// SPDX-License-Identifier: AGPL-3.0-only
//
// What a message does to a room. Plain functions with no Cloudflare APIs, so they run in Node;
// `room.ts` adds storage and sockets around them.

import {
  addBot,
  applyAction,
  applyPlayerAction,
  BOT_LANGS,
  botName,
  botTakeover,
  botToMove,
  checkHint,
  findWord,
  leaveSeat,
  MAX_HUMANS,
  movePlayer,
  rematch,
  removeBot,
  seatOfPlayer,
  startRoom,
  takeSeat,
} from '@hintuition/shared';
import type {
  BotData,
  ClientMessage,
  PlayerAction,
  Practice,
  Rng,
  Room,
  Seat,
  ServerMessage,
  Settings,
  WordList,
} from '@hintuition/shared';
import { botAction, botWait } from './bots.ts';

/** What a room's Durable Object stores, as one value (design §6). */
export interface Stored {
  room: Room;
  /** SHA-256 of each player's token. Kept outside `room`, so no view can reach it. */
  tokenHashes: Record<string, string>;
  /**
   * When the host's clock to hand over started: set while the host is offline (design §6). It
   * is never shown to anyone, so it lives here and not in `room`.
   */
  hostLeftAt?: number;
  /**
   * When the next bot moves: set while it is a bot's turn and a player is online (BOTS §5). Like
   * `hostLeftAt`, it is never shown to anyone.
   */
  botMoveAt?: number;
  /**
   * When each seated player went offline, by player id, for as long as their 60 s run
   * (HN-ROOM-6). After that the seat itself says that they are away. Never shown to anyone.
   */
  leftAt?: Record<string, number>;
}

export interface Context {
  now: number;
  rng: Rng;
  words: WordList;
  /** The bots' word data; null when the message does not need it, or when it cannot be read. */
  bots: BotData | null;
}

/** `error` is what the sender alone is told; the room stays as it was. */
export type Handled =
  | { ok: true; room: Room }
  | { ok: false; error: Extract<ServerMessage, { t: 'error' | 'hintWarning' }> };

const DEFAULT_SETTINGS: Settings = {
  board: '4x5',
  lang: 'en',
  themes: [],
  difficulty: 'normal',
  hintSec: 0,
  guessSec: 0,
  botLevel: 'normal',
  christmas: false,
};

/**
 * A stored room with every setting. One saved before a setting was added, by the version that ran
 * until a deploy, gets its default.
 */
export function withAllSettings(stored: Stored): Stored {
  const { room } = stored;
  if (Object.keys(DEFAULT_SETTINGS).every((key) => key in room.settings)) return stored;
  return { ...stored, room: { ...room, settings: { ...DEFAULT_SETTINGS, ...room.settings } } };
}

export function newRoom(
  code: string,
  playerId: string,
  name: string,
  tokenHash: string,
  now: number,
  lang = DEFAULT_SETTINGS.lang,
): Stored {
  return {
    room: {
      code,
      hostPlayerId: playerId,
      settings: { ...DEFAULT_SETTINGS, lang },
      seats: [],
      players: [{ playerId, name, connected: false }],
      boardScreens: 0,
      usedWords: [],
      lastActivity: now,
    },
    tokenHashes: { [playerId]: tokenHash },
  };
}

export type Admitted =
  { ok: true; stored: Stored; changed: boolean } | { ok: false; error: 'bad-token' | 'room-full' };

/**
 * Who may open a player socket. A known player must show the same token. A new one is added with
 * theirs, up to 12 humans (HN-ROOM-8). When the room is full, someone who has left without a
 * seat makes way. `online` holds the ids that have a socket now.
 */
export function admit(
  stored: Stored,
  playerId: string,
  tokenHash: string,
  online: ReadonlySet<string>,
): Admitted {
  const known = Object.hasOwn(stored.tokenHashes, playerId);
  if (known) {
    return stored.tokenHashes[playerId] === tokenHash
      ? { ok: true, stored, changed: false }
      : { ok: false, error: 'bad-token' };
  }
  const { room } = stored;
  let players = room.players;
  const tokenHashes = { ...stored.tokenHashes };
  if (players.length >= MAX_HUMANS) {
    const gone = players.find(
      (p) =>
        !online.has(p.playerId) &&
        p.playerId !== room.hostPlayerId &&
        !seatOfPlayer(room, p.playerId),
    );
    if (!gone) return { ok: false, error: 'room-full' };
    players = players.filter((p) => p !== gone);
    delete tokenHashes[gone.playerId];
  }
  tokenHashes[playerId] = tokenHash;
  players = [...players, { playerId, name: '', connected: false }];
  return {
    ok: true,
    changed: true,
    stored: { ...stored, room: { ...room, players }, tokenHashes },
  };
}

/**
 * The stored room after an accepted change. A player who is no longer in the room (kicked) loses
 * their token hash, so their token stops working.
 */
export function withRoom(stored: Stored, room: Room): Stored {
  const ids = new Set(room.players.map((p) => p.playerId));
  const tokenHashes = Object.fromEntries(
    Object.entries(stored.tokenHashes).filter(([id]) => ids.has(id)),
  );
  return { ...stored, room, tokenHashes };
}

const fail = (code: string, card?: number): Handled => ({
  ok: false,
  error: { t: 'error', code, msg: code, ...(card !== undefined && { card }) },
});

const done = (result: { ok: true; room: Room } | { ok: false; error: string }): Handled =>
  result.ok ? { ok: true, room: result.room } : fail(result.error);

/** Sets the player's name, on their seat too. */
function hello(room: Room, playerId: string, name: string): Handled {
  const player = room.players.find((p) => p.playerId === playerId);
  if (!player) return fail('no-such-player');
  if (player.name === name) return { ok: true, room };
  return {
    ok: true,
    room: {
      ...room,
      players: room.players.map((p) => (p === player ? { ...p, name } : p)),
      seats: room.seats.map((s) => (s.playerId === playerId ? { ...s, name } : s)),
    },
  };
}

/** A move in the running game by the one in this seat, a person or a bot. */
function act(room: Room, seat: Seat | undefined, action: PlayerAction, now: number): Handled {
  if (!room.game) return fail('no-game');
  if (!seat) return fail('not-seated');
  const result = applyPlayerAction(room, seat.id, action, now);
  if (!result.ok || action.t !== 'hint') return done(result);
  // The turn and role are right, so now check the word itself (HN-PLAY-5).
  const check = checkHint(action.word, room.game, room.settings.lang);
  if (!check.ok) return fail(check.reason, 'card' in check ? check.card : undefined);
  return done(applyPlayerAction(room, seat.id, { ...action, word: check.word }, now));
}

/**
 * Holds back a person's hint, which the rules have accepted, when the bot that must guess it does
 * not know the word (HN-BOT-7).
 */
function warned(hinted: Handled, bots: BotData | null): Handled {
  if (!hinted.ok || !bots || !botToMove(hinted.room)) return hinted;
  const { word } = hinted.room.game!.hint!;
  if (findWord(bots, word) !== undefined) return hinted;
  return { ok: false, error: { t: 'hintWarning', word } };
}

/** A person's seat with no bot in it: theirs to play when they are back. */
function withoutBot(seat: Seat): Seat {
  const next = { ...seat };
  delete next.byBot;
  return next;
}

/**
 * New settings for the lobby. Bots already seated take the new level in their names, and leave
 * their seats when the new word language has no bots (HN-I18N-4): a person's seat that a bot
 * played stays, as the seat of a player who is away.
 */
function changeSettings(room: Room, patch: Partial<Room['settings']>): Room {
  const settings = { ...room.settings, ...patch };
  if (JSON.stringify(settings) === JSON.stringify(room.settings)) return room;
  const name = botName(settings.botLevel);
  const seats = BOT_LANGS.includes(settings.lang)
    ? room.seats.map((s) => (s.kind === 'bot' ? { ...s, name } : s))
    : room.seats.filter((s) => s.kind !== 'bot').map((s) => (s.byBot ? withoutBot(s) : s));
  return { ...room, settings, seats };
}

/**
 * The host removes a player (HN-ROOM-7). During a game only a player with no seat can go: a
 * seated one is replaced by a bot instead (HN-ROOM-6). There is no ban; the client is told not
 * to reconnect (4002).
 */
function kick(room: Room, hostId: string, target: string): Handled {
  if (hostId !== room.hostPlayerId) return fail('not-host');
  if (target === hostId) return fail('is-host');
  if (!room.players.some((p) => p.playerId === target)) return fail('no-such-player');
  const playing = room.game && room.game.phase !== 'over';
  if (playing && seatOfPlayer(room, target)) return fail('game-running');
  return {
    ok: true,
    room: {
      ...room,
      players: room.players.filter((p) => p.playerId !== target),
      seats: room.seats.filter((s) => s.playerId !== target),
    },
  };
}

function apply(room: Room, playerId: string, msg: ClientMessage, ctx: Context): Handled {
  const play = (action: PlayerAction) => act(room, seatOfPlayer(room, playerId), action, ctx.now);
  switch (msg.t) {
    case 'hello':
      return hello(room, playerId, msg.name);
    case 'seat': {
      const name = room.players.find((p) => p.playerId === playerId)?.name;
      if (!name) return fail('no-name');
      return done(takeSeat(room, playerId, name, msg.team, msg.role));
    }
    case 'leaveSeat':
      return done(leaveSeat(room, playerId));
    case 'addBot':
      return done(addBot(room, playerId, msg.team, msg.role));
    case 'removeBot':
      return done(removeBot(room, playerId, msg.seatId));
    case 'settings':
      if (playerId !== room.hostPlayerId) return fail('not-host');
      if (room.game) return fail('game-running');
      return { ok: true, room: changeSettings(room, msg.settings) };
    case 'move':
      return done(movePlayer(room, playerId, msg.playerId, msg.team, msg.role));
    case 'kick':
      return kick(room, playerId, msg.playerId);
    case 'start':
      return done(startRoom(room, playerId, ctx.words, ctx.rng, ctx.now));
    case 'rematch':
      return done(rematch(room, playerId, msg.swap));
    case 'hint': {
      const hinted = play({ t: 'hint', word: msg.word, count: msg.count });
      return msg.force ? hinted : warned(hinted, ctx.bots);
    }
    case 'suggest':
    case 'reveal':
      return play({ t: msg.t, card: msg.card });
    case 'endTurn':
      return play({ t: 'endTurn' });
    case 'botTakeover':
      return done(botTakeover(room, playerId, msg.seatId));
  }
}

/**
 * One checked message from a player. An accepted change moves `lastActivity`; a message that
 * changes nothing returns the same room, so it costs no storage write.
 */
export function handle(room: Room, playerId: string, msg: ClientMessage, ctx: Context): Handled {
  const result = apply(room, playerId, msg, ctx);
  if (!result.ok || result.room === room) return result;
  return { ok: true, room: { ...result.room, lastActivity: ctx.now } };
}

/**
 * Practice with bots (HN-ROOM-4): the new room with its host on Blue, bots in the three other
 * seats and the game started. The host's own messages do it, so every rule of the lobby holds.
 */
export function startPractice(room: Room, { role, level }: Practice, ctx: Context): Room {
  const messages: ClientMessage[] = [
    { t: 'settings', settings: { botLevel: level } },
    { t: 'seat', team: 'blue', role },
    { t: 'addBot', team: 'blue', role: role === 'hinter' ? 'guesser' : 'hinter' },
    { t: 'addBot', team: 'orange', role: 'hinter' },
    { t: 'addBot', team: 'orange', role: 'guesser' },
    { t: 'start' },
  ];
  return messages.reduce((before, message) => {
    const result = handle(before, room.hostPlayerId, message, ctx);
    if (!result.ok) throw new Error(`Practice: "${message.t}" was refused`);
    return result.room;
  }, room);
}

/** A room closes 2 h after its last activity (HN-ROOM-8). */
export const ROOM_TTL_MS = 2 * 60 * 60 * 1000;

/** How long the host may be offline before someone else takes over (design §6). */
export const HOST_GRACE_MS = 30_000;

/** How long until a bot tries again when it could not move. */
export const BOT_RETRY_MS = 10_000;

/** How long a seated player is offline before the host may hand the seat to a bot (HN-ROOM-6). */
export const AWAY_MS = 60_000;

/**
 * The room's one alarm (design §6): the earliest of the turn timer, the next bot move, the host
 * hand-over, a seat whose player has been away for 60 s, and expiry.
 */
export function nextAlarm(
  stored: Pick<Stored, 'room' | 'hostLeftAt' | 'botMoveAt' | 'leftAt'>,
): number {
  const { room, hostLeftAt, botMoveAt, leftAt = {} } = stored;
  const times = [room.lastActivity + ROOM_TTL_MS];
  if (hostLeftAt !== undefined) times.push(hostLeftAt + HOST_GRACE_MS);
  if (room.game?.timerEndsAt !== undefined) times.push(room.game.timerEndsAt);
  if (botMoveAt !== undefined) times.push(botMoveAt);
  for (const left of Object.values(leftAt)) times.push(left + AWAY_MS);
  return Math.min(...times);
}

/** Whether a bot moves now. It waits while no player is online, whatever its clock says. */
export const botDue = (stored: Stored, online: ReadonlySet<string>, now: number): boolean =>
  stored.botMoveAt !== undefined && now >= stored.botMoveAt && online.size > 0;

/**
 * The bot's move, by the same rules as a person's. Without its word data it tries again later. So
 * does a bot whose move is refused: that must never happen, and must not fire the alarm in a loop.
 */
function moveBot(stored: Stored, now: number, bots: BotData | null): Stored {
  const { room } = stored;
  const moved =
    bots && act(room, botToMove(room), botAction(room.game!, room.settings.botLevel, bots), now);
  return moved?.ok ? { ...stored, room: moved.room } : { ...stored, botMoveAt: now + BOT_RETRY_MS };
}

export type Fired = { t: 'expire' } | { t: 'room'; stored: Stored };

/**
 * What an alarm does at `now`. Expiry comes first, then the turn timer: it ends the turn that a
 * bot was about to play. Neither a timeout nor a bot's move is activity, so they never keep an
 * abandoned room open. An early or stale alarm returns the same `stored`. `bots` is needed only
 * when a bot is due.
 */
export function onAlarm(
  stored: Stored,
  online: ReadonlySet<string>,
  now: number,
  bots: BotData | null,
): Fired {
  const { room } = stored;
  if (now >= room.lastActivity + ROOM_TTL_MS) return { t: 'expire' };
  const game = room.game;
  if (game?.timerEndsAt !== undefined && now >= game.timerEndsAt) {
    const result = applyAction(game, { t: 'timeout' }, now, room.settings);
    if (result.ok) {
      return { t: 'room', stored: { ...stored, room: { ...room, game: result.game } } };
    }
  }
  return { t: 'room', stored: botDue(stored, online, now) ? moveBot(stored, now, bots) : stored };
}

/** The stored room with one of its clocks stopped. */
function stopped(stored: Stored, clock: 'hostLeftAt' | 'botMoveAt'): Stored {
  const next = { ...stored };
  delete next[clock];
  return next;
}

/**
 * The host hand-over (HN-ROOM-7, design §6), run whenever presence or names may have changed and
 * on the alarm. While the host is offline a 30 s clock runs; when it is up, the earliest joiner
 * who is online and named becomes host, seated or not. If there is nobody to take over, the
 * clock stops and starts again with the next event. The old host stays a player on return. A
 * hand-over is not activity, so it never keeps a room open. Returns `stored` when nothing
 * changes.
 */
export function watchHost(stored: Stored, online: ReadonlySet<string>, now: number): Stored {
  const { room, hostLeftAt } = stored;
  if (online.has(room.hostPlayerId)) {
    return hostLeftAt === undefined ? stored : stopped(stored, 'hostLeftAt');
  }
  if (hostLeftAt === undefined) return { ...stored, hostLeftAt: now };
  if (now < hostLeftAt + HOST_GRACE_MS) return stored;
  const heir = room.players.find((p) => p.name && online.has(p.playerId));
  const next = stopped(stored, 'hostLeftAt');
  return heir ? { ...next, room: { ...room, hostPlayerId: heir.playerId } } : next;
}

/** A person's seat as it is once they are back: theirs to play, and no longer away. */
function returned(seat: Seat): Seat {
  const next = withoutBot(seat);
  delete next.away;
  return next;
}

/**
 * The seats of players who are away (HN-ROOM-6), run like `watchHost`. A 60 s clock runs for each
 * seated player who is offline, in the lobby too; when it is up their seat is marked `away`, and
 * the host may hand it to a bot. The player's return stops the clock, and takes both marks off
 * the seat: the bot stops playing it at once. Neither is activity. Returns `stored` when nothing
 * changes.
 */
export function watchSeats(stored: Stored, online: ReadonlySet<string>, now: number): Stored {
  const { room, leftAt: before = {} } = stored;
  const leftAt: Record<string, number> = {};
  const seats = room.seats.map((seat): Seat => {
    const id = seat.kind === 'human' ? seat.playerId : undefined;
    if (id === undefined) return seat;
    if (online.has(id)) return seat.away || seat.byBot ? returned(seat) : seat;
    if (seat.away) return seat;
    const left = before[id] ?? now;
    if (now >= left + AWAY_MS) return { ...seat, away: true };
    leftAt[id] = left;
    return seat;
  });
  const sameSeats = seats.every((seat, i) => seat === room.seats[i]);
  const ids = Object.keys(leftAt);
  const sameClocks =
    ids.length === Object.keys(before).length && ids.every((id) => leftAt[id] === before[id]);
  if (sameSeats && sameClocks) return stored;
  const next: Stored = { ...stored, room: sameSeats ? room : { ...room, seats } };
  if (ids.length > 0) next.leftAt = leftAt;
  else delete next.leftAt;
  return next;
}

/**
 * The bots' clock (BOTS §5), run after every change from `before` to `after`, and when someone
 * comes or goes. A bot's wait starts when the game reaches its move; a change outside the game, such
 * as a new name, does not start it again. The clock stops while no player is online: a Board
 * screen is not a player. Returns `after` when nothing changes.
 */
export function watchBots(
  before: Stored,
  after: Stored,
  online: ReadonlySet<string>,
  now: number,
  rng: Rng,
): Stored {
  const { game } = after.room;
  const waiting = after.botMoveAt !== undefined;
  if (!game || online.size === 0 || !botToMove(after.room)) {
    return waiting ? stopped(after, 'botMoveAt') : after;
  }
  if (waiting && game === before.room.game) return after;
  return { ...after, botMoveAt: now + botWait(game, rng) };
}

/** The room with `connected` read from the live sockets. It is never stored. */
export function withPresence(room: Room, online: ReadonlySet<string>, boardScreens: number): Room {
  return {
    ...room,
    boardScreens,
    players: room.players.map((p) => ({ ...p, connected: online.has(p.playerId) })),
    seats: room.seats.map((s) =>
      s.kind === 'human' ? { ...s, connected: online.has(s.playerId!) } : s,
    ),
  };
}
