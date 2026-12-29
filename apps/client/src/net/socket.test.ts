// SPDX-License-Identifier: AGPL-3.0-only

import { FINAL_CLOSE_CODES } from '@hintuition/shared';
import type { RoomView } from '@hintuition/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  backoffMs,
  finalReason,
  parseServerMessage,
  RoomSocket,
  type SocketLike,
  type SocketStatus,
} from './socket.ts';

/** A WebSocket stand-in that the test opens, feeds and closes by hand. */
class FakeSocket {
  readyState = 0;
  readonly sent: string[] = [];
  closedWith: [number?, string?] | null = null;
  onopen: SocketLike['onopen'] = null;
  onmessage: SocketLike['onmessage'] = null;
  onclose: SocketLike['onclose'] = null;
  onerror: SocketLike['onerror'] = null;

  send(data: string): void {
    this.sent.push(data);
  }

  close(code?: number, reason?: string): void {
    this.closedWith = [code, reason];
    this.readyState = 3;
  }

  serverOpens(): void {
    this.readyState = 1;
    this.onopen?.call(this as never, new Event('open'));
  }

  serverSends(data: unknown): void {
    const text = typeof data === 'string' ? data : JSON.stringify(data);
    this.onmessage?.call(this as never, { data: text } as MessageEvent);
  }

  serverCloses(code: number, reason = ''): void {
    this.readyState = 3;
    this.onerror?.call(this as never, new Event('error'));
    this.onclose?.call(this as never, { code, reason } as CloseEvent);
  }
}

const ROOM = { code: 'BCDFG', players: [] } as unknown as RoomView;

function setup() {
  const sockets: FakeSocket[] = [];
  const room = new RoomSocket('ws://test/rooms/BCDFG/ws', () => {
    const socket = new FakeSocket();
    sockets.push(socket);
    return socket as unknown as SocketLike;
  });
  const last = (): FakeSocket => sockets[sockets.length - 1]!;
  const status = (): SocketStatus => room.getSnapshot().status;
  return { room, sockets, last, status };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('backoffMs', () => {
  it('waits 1, 2, 4 and 8 s, then every 10 s (design §6)', () => {
    expect([1, 2, 3, 4, 5, 6, 20].map(backoffMs)).toEqual([
      1000, 2000, 4000, 8000, 10_000, 10_000, 10_000,
    ]);
  });
});

describe('finalReason', () => {
  it('stops on every final close code and on nothing else', () => {
    for (const code of FINAL_CLOSE_CODES) expect(finalReason(code, '')).not.toBeNull();
    for (const code of [1000, 1001, 1006, 1011, 1012, 4999]) {
      expect(finalReason(code, '')).toBeNull();
    }
  });

  it('names each reason', () => {
    expect(finalReason(4000, 'replaced')).toBe('replaced');
    expect(finalReason(4001, 'expired')).toBe('expired');
    expect(finalReason(4002, 'kicked')).toBe('kicked');
    expect(finalReason(4003, 'unknown-room')).toBe('unknown-room');
    expect(finalReason(4004, 'bad-token')).toBe('bad-token');
    expect(finalReason(4004, 'room-full')).toBe('room-full');
  });
});

describe('parseServerMessage', () => {
  it('accepts the server message kinds', () => {
    expect(parseServerMessage(JSON.stringify({ t: 'state', room: ROOM }))).toEqual({
      t: 'state',
      room: ROOM,
    });
    expect(parseServerMessage('{"t":"error","code":"not-host","msg":"x"}')?.t).toBe('error');
    expect(parseServerMessage('{"t":"hintWarning","word":"zoo"}')?.t).toBe('hintWarning');
  });

  it('ignores anything else', () => {
    for (const data of ['', 'nope', '[]', 'null', '{"t":"other"}', '{"t":"state"}', 42]) {
      expect(parseServerMessage(data)).toBeNull();
    }
  });
});

describe('RoomSocket', () => {
  it('connects, keeps the newest view and passes every message on', () => {
    const { room, last, status } = setup();
    const heard: string[] = [];
    room.onMessage((m) => heard.push(m.t));
    expect(status()).toEqual({ kind: 'idle' });

    room.connect();
    expect(status()).toEqual({ kind: 'connecting', failures: 0 });
    last().serverOpens();
    expect(status()).toEqual({ kind: 'open' });

    last().serverSends({ t: 'state', room: ROOM });
    last().serverSends('not json');
    last().serverSends({ t: 'error', code: 'not-host', msg: 'x' });
    expect(room.getSnapshot().room).toEqual(ROOM);
    expect(heard).toEqual(['state', 'error']);
  });

  it('tells subscribers of each change, and stops when they unsubscribe', () => {
    const { room, last } = setup();
    const listener = vi.fn();
    const stop = room.subscribe(listener);
    room.connect();
    last().serverOpens();
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    last().serverSends({ t: 'state', room: ROOM });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('sends only while open, and never queues', () => {
    const { room, last } = setup();
    expect(room.send({ t: 'start' })).toBe(false);
    room.connect();
    expect(room.send({ t: 'start' })).toBe(false);
    last().serverOpens();
    expect(room.send({ t: 'endTurn' })).toBe(true);
    expect(last().sent).toEqual(['{"t":"endTurn"}']);
  });

  it('reconnects after a drop with backoff 1, 2, 4, 8, 10, 10 s', () => {
    const { room, sockets, last, status } = setup();
    room.connect();
    const waits: number[] = [];
    for (let i = 0; i < 6; i++) {
      const before = sockets.length;
      last().serverCloses(1006);
      const s = status();
      expect(s.kind).toBe('waiting');
      const wait = s.kind === 'waiting' ? s.retryAt - Date.now() : -1;
      waits.push(wait);
      vi.advanceTimersByTime(wait - 1);
      expect(sockets.length).toBe(before);
      vi.advanceTimersByTime(1);
      expect(sockets.length).toBe(before + 1);
      expect(status()).toEqual({ kind: 'connecting', failures: i + 1 });
    }
    expect(waits).toEqual([1000, 2000, 4000, 8000, 10_000, 10_000]);
  });

  it('starts the backoff again once a view arrives, not on a bare open', () => {
    const { room, last, status } = setup();
    room.connect();
    last().serverCloses(1006);
    vi.advanceTimersByTime(1000);
    // Opens and drops at once: still backing off.
    last().serverOpens();
    last().serverCloses(1006);
    expect(status()).toMatchObject({ kind: 'waiting', failures: 2 });
    vi.advanceTimersByTime(2000);
    last().serverOpens();
    last().serverSends({ t: 'state', room: ROOM });
    last().serverCloses(1001);
    expect(status()).toMatchObject({ kind: 'waiting', failures: 1 });
  });

  it.each([
    [4000, 'replaced', 'replaced'],
    [4001, 'expired', 'expired'],
    [4002, 'kicked', 'kicked'],
    [4003, 'unknown-room', 'unknown-room'],
    [4004, 'bad-token', 'bad-token'],
    [4004, 'room-full', 'room-full'],
  ] as const)('stops for good on %i %s', (code, reason, expected) => {
    const { room, sockets, last, status } = setup();
    room.connect();
    last().serverOpens();
    last().serverCloses(code, reason);
    expect(status()).toEqual({ kind: 'closed', reason: expected });
    vi.advanceTimersByTime(60_000);
    expect(sockets.length).toBe(1);
  });

  it('retries at once on retryNow, and only while waiting', () => {
    const { room, sockets, last } = setup();
    room.retryNow();
    expect(sockets.length).toBe(0);
    room.connect();
    room.retryNow();
    expect(sockets.length).toBe(1);
    last().serverCloses(1006);
    room.retryNow();
    expect(sockets.length).toBe(2);
    // The skipped timer does not fire a second socket later.
    vi.advanceTimersByTime(60_000);
    expect(sockets.length).toBe(2);
  });

  it('closes on leave, ignores the old socket after, and can start again', () => {
    const { room, sockets, last, status } = setup();
    room.connect();
    const first = last();
    first.serverOpens();
    room.close();
    expect(first.closedWith).toEqual([1000, 'left']);
    expect(status()).toEqual({ kind: 'closed', reason: 'left' });
    // Late events from the old socket change nothing.
    first.serverSends({ t: 'state', room: ROOM });
    first.serverCloses(1006);
    vi.advanceTimersByTime(60_000);
    expect(sockets.length).toBe(1);
    expect(room.getSnapshot().room).toBeNull();

    // React's StrictMode closes and connects the same socket again.
    room.connect();
    expect(sockets.length).toBe(2);
    expect(status()).toEqual({ kind: 'connecting', failures: 0 });
  });

  it('stops a pending retry on leave', () => {
    const { room, sockets, last } = setup();
    room.connect();
    last().serverCloses(1006);
    room.close();
    vi.advanceTimersByTime(60_000);
    expect(sockets.length).toBe(1);
  });

  it('does not open a second socket when connect is called twice', () => {
    const { room, sockets, last } = setup();
    room.connect();
    room.connect();
    expect(sockets.length).toBe(1);
    last().serverCloses(1006);
    room.connect();
    expect(sockets.length).toBe(1);
  });
});
