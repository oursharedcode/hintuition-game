// SPDX-License-Identifier: AGPL-3.0-only
//
// Messages between client and server (design §5).

import { z } from 'zod';
import { TEAMS, THEMES, WORD_LANGS } from './rules/types.ts';
import type { RoomView } from './rules/view.ts';

/** No vowels and no Y, so a room code never spells a word (HN-ROOM-1, design §6). */
export const ROOM_CODE_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
export const ROOM_CODE_LENGTH = 5;
export const ROOM_CODE_PATTERN = new RegExp(`^[${ROOM_CODE_LETTERS}]{${ROOM_CODE_LENGTH}}$`);

/** Display names are 1–16 characters (HN-ROOM-5), counted as code points. */
export const NAME_MAX = 16;

export const playerName = z
  .string()
  .trim()
  .refine((name) => name.length > 0 && [...name].length <= NAME_MAX);

const role = z.enum(['hinter', 'guesser']);
const level = z.enum(['easy', 'normal', 'hard']);

/** Practice with bots (HN-ROOM-4): the host's role on Blue, and how well the three bots play. */
const practice = z.object({ role, level });
export type Practice = z.infer<typeof practice>;

export const createRoomRequest = z.object({
  name: playerName,
  uiLang: z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,4})?$/),
  /** With it, the room opens in a game that has already started, with bots in the other seats. */
  practice: practice.optional(),
});
export type CreateRoomRequest = z.infer<typeof createRoomRequest>;

export const createRoomResponse = z.object({
  code: z.string().regex(ROOM_CODE_PATTERN),
  playerId: z.string(),
  token: z.string(),
});
export type CreateRoomResponse = z.infer<typeof createRoomResponse>;

// ---- WebSocket ----------------------------------------------------------------------------

/** A player's own id and token are made by the browser: a UUID and a long random string. */
export const playerIdSchema = z.uuid();
export const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/);

/** Incoming messages over this many a second on one socket are dropped (HN-NET-4). */
export const MESSAGES_PER_SEC = 20;
/** A longer incoming message is refused unread. */
export const MAX_MESSAGE_CHARS = 1024;
/** Room limits (HN-ROOM-8). */
export const MAX_HUMANS = 12;
export const MAX_BOARD_SCREENS = 3;
/** Close code: the same player connected again, so this socket should not reconnect. */
export const CLOSE_REPLACED = 4000;
/** Close code: the room expired and is gone (HN-ROOM-8), so this socket should not reconnect. */
export const CLOSE_EXPIRED = 4001;
/** Close code: the host removed this player (HN-ROOM-7), so this socket should not reconnect. */
export const CLOSE_KICKED = 4002;
/**
 * Close code: no room has this code (never made, or expired). The server opens the socket only
 * to close it, because a browser cannot read the status of a refused upgrade.
 */
export const CLOSE_UNKNOWN_ROOM = 4003;
/** Close code: the room refused this socket; the reason is a `SocketRefusal`. */
export const CLOSE_REFUSED = 4004;
export type SocketRefusal = 'bad-token' | 'room-full';
/** After these close codes a client must not reconnect on its own. */
export const FINAL_CLOSE_CODES: readonly number[] = [
  CLOSE_REPLACED,
  CLOSE_EXPIRED,
  CLOSE_KICKED,
  CLOSE_UNKNOWN_ROOM,
  CLOSE_REFUSED,
];

const team = z.enum(TEAMS);
const card = z.number().int().min(0).max(99);
const seatId = z.string().max(40);
const timerSec = z.union([
  z.literal(0),
  z.literal(60),
  z.literal(90),
  z.literal(120),
  z.literal(180),
]);

const theme = z.enum(THEMES);

export const settingsPatch = z
  .object({
    board: z.enum(['4x5', '5x5']),
    lang: z.enum(WORD_LANGS),
    themes: z.union([z.tuple([]), z.tuple([theme, theme]).refine(([a, b]) => a !== b)]),
    difficulty: level,
    hintSec: timerSec,
    guessSec: timerSec,
    botLevel: level,
    christmas: z.boolean(),
  })
  .partial();

export const clientMessage = z.discriminatedUnion('t', [
  z.object({ t: z.literal('hello'), name: playerName }),
  z.object({ t: z.literal('seat'), team, role }),
  z.object({ t: z.literal('leaveSeat') }),
  z.object({ t: z.literal('addBot'), team, role }),
  z.object({ t: z.literal('removeBot'), seatId }),
  z.object({ t: z.literal('settings'), settings: settingsPatch }),
  z.object({ t: z.literal('move'), playerId: playerIdSchema, team, role }),
  z.object({ t: z.literal('kick'), playerId: playerIdSchema }),
  z.object({ t: z.literal('start') }),
  z.object({
    t: z.literal('hint'),
    word: z.string().max(100),
    count: z.number().int(),
    force: z.boolean().optional(),
  }),
  z.object({ t: z.literal('suggest'), card }),
  z.object({ t: z.literal('reveal'), card }),
  z.object({ t: z.literal('endTurn') }),
  z.object({ t: z.literal('botTakeover'), seatId }),
  z.object({ t: z.literal('rematch'), swap: z.boolean() }),
]);
export type ClientMessage = z.infer<typeof clientMessage>;

export type ServerMessage =
  | { t: 'state'; room: RoomView }
  /** `card` names the board card a refused hint clashes with (HN-PLAY-5). */
  | { t: 'error'; code: string; msg: string; card?: number }
  /**
   * The Hinter's bot partner does not know this word, so the hint was not given (HN-BOT-7). The
   * same `hint` with `force` gives it anyway. Only that Hinter is sent this.
   */
  | { t: 'hintWarning'; word: string };
