// SPDX-License-Identifier: AGPL-3.0-only
//
// A player's id and token for each room, kept in localStorage so a refresh or a dropped network
// returns them to their seat (HN-ROOM-5, design §6). A joiner's browser makes its own pair.

import { playerIdSchema, ROOM_CODE_PATTERN, tokenSchema } from '@hintuition/shared';

export interface Identity {
  playerId: string;
  token: string;
}

export interface RoomSession extends Identity {
  code: string;
  /** Came in by Join, not by Create room: the interface follows the room's words (D-19). */
  joined?: boolean;
}

/** The parts of `Storage` used here, so tests can pass a Map-backed one. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const PREFIX = 'hintuition.room.';

/** localStorage, or null where the browser blocks it (some private modes throw on access). */
export function browserStore(): KeyValueStore | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** A fresh id and token: a UUID and 32 random bytes in base64url (43 characters). */
export function newIdentity(): Identity {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return { playerId: crypto.randomUUID(), token };
}

export function loadSession(
  code: string,
  store: KeyValueStore | null = browserStore(),
): RoomSession | null {
  try {
    const raw = store?.getItem(PREFIX + code);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<RoomSession>;
    const valid =
      data.code === code &&
      ROOM_CODE_PATTERN.test(code) &&
      playerIdSchema.safeParse(data.playerId).success &&
      tokenSchema.safeParse(data.token).success;
    if (!valid) return null;
    const session = { code, playerId: data.playerId!, token: data.token! };
    return data.joined === true ? { ...session, joined: true } : session;
  } catch {
    return null;
  }
}

/** Saves the session. Returns false when storage is blocked or full. */
export function saveSession(
  session: RoomSession,
  store: KeyValueStore | null = browserStore(),
): boolean {
  try {
    if (!store) return false;
    store.setItem(PREFIX + session.code, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function forgetSession(code: string, store: KeyValueStore | null = browserStore()): void {
  try {
    store?.removeItem(PREFIX + code);
  } catch {
    // Nothing to do: blocked storage holds nothing.
  }
}
