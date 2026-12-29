// SPDX-License-Identifier: AGPL-3.0-only

import { playerIdSchema, tokenSchema } from '@hintuition/shared';
import { describe, expect, it } from 'vitest';
import { roomSocketUrl } from './api.ts';
import {
  forgetSession,
  loadSession,
  newIdentity,
  saveSession,
  type KeyValueStore,
} from './session.ts';

function memoryStore(): KeyValueStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

const blocked: KeyValueStore = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

describe('newIdentity', () => {
  it('makes an id and token the server accepts, different each time', () => {
    const a = newIdentity();
    const b = newIdentity();
    expect(playerIdSchema.safeParse(a.playerId).success).toBe(true);
    expect(tokenSchema.safeParse(a.token).success).toBe(true);
    expect(a.token).toHaveLength(43);
    expect(a.token).not.toBe(b.token);
    expect(a.playerId).not.toBe(b.playerId);
  });
});

describe('room sessions (HN-ROOM-5)', () => {
  it('saves, loads and forgets one per room', () => {
    const store = memoryStore();
    const one = { code: 'BCDFG', ...newIdentity() };
    const two = { code: 'HJKLM', ...newIdentity() };
    expect(saveSession(one, store)).toBe(true);
    saveSession(two, store);
    expect(loadSession('BCDFG', store)).toEqual(one);
    expect(loadSession('HJKLM', store)).toEqual(two);
    forgetSession('BCDFG', store);
    expect(loadSession('BCDFG', store)).toBeNull();
    expect(loadSession('HJKLM', store)).toEqual(two);
  });

  it('remembers who came in by Join, and nobody else (D-19)', () => {
    const store = memoryStore();
    const guest = { code: 'BCDFG', ...newIdentity(), joined: true };
    saveSession(guest, store);
    expect(loadSession('BCDFG', store)).toEqual(guest);
    saveSession({ code: 'HJKLM', ...newIdentity() }, store);
    expect(loadSession('HJKLM', store)).not.toHaveProperty('joined');
  });

  it('ignores damaged or mismatched entries', () => {
    const store = memoryStore();
    const good = { code: 'BCDFG', ...newIdentity() };
    store.map.set('hintuition.room.BCDFG', '{not json');
    expect(loadSession('BCDFG', store)).toBeNull();
    store.map.set('hintuition.room.BCDFG', JSON.stringify({ ...good, code: 'HJKLM' }));
    expect(loadSession('BCDFG', store)).toBeNull();
    store.map.set('hintuition.room.BCDFG', JSON.stringify({ ...good, token: 'short' }));
    expect(loadSession('BCDFG', store)).toBeNull();
  });

  it('survives blocked storage', () => {
    const session = { code: 'BCDFG', ...newIdentity() };
    expect(saveSession(session, blocked)).toBe(false);
    expect(loadSession('BCDFG', blocked)).toBeNull();
    expect(() => forgetSession('BCDFG', blocked)).not.toThrow();
    expect(saveSession(session, null)).toBe(false);
  });
});

describe('roomSocketUrl', () => {
  it('builds a player socket and a Board screen socket', () => {
    const who = { playerId: '6f1c2d3e-4b5a-4c6d-8e7f-0123456789ab', token: 'a'.repeat(43) };
    expect(roomSocketUrl('BCDFG', who, 'wss://api.test')).toBe(
      `wss://api.test/rooms/BCDFG/ws?playerId=${who.playerId}&token=${who.token}`,
    );
    expect(roomSocketUrl('BCDFG', 'board', 'ws://127.0.0.1:5231')).toBe(
      'ws://127.0.0.1:5231/rooms/BCDFG/ws?view=board',
    );
  });
});
