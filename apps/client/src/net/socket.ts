// SPDX-License-Identifier: AGPL-3.0-only
//
// One room's WebSocket, with reconnect (design §6): after a drop it tries again in 1, 2, 4 and
// 8 s, then every 10 s, and stops for good on the close codes that say not to (design §5). The
// snapshot suits React's useSyncExternalStore.

import {
  CLOSE_EXPIRED,
  CLOSE_KICKED,
  CLOSE_REFUSED,
  CLOSE_REPLACED,
  CLOSE_UNKNOWN_ROOM,
} from '@hintuition/shared';
import type { ClientMessage, RoomView, ServerMessage } from '@hintuition/shared';

const BACKOFF_STEPS_MS = [1000, 2000, 4000, 8000];
const BACKOFF_MAX_MS = 10_000;
const OPEN = 1;

/** The wait before the next try, after `failures` failed or dropped connections in a row. */
export const backoffMs = (failures: number): number =>
  BACKOFF_STEPS_MS[failures - 1] ?? BACKOFF_MAX_MS;

/** Why a socket stopped for good. `left` is this client's own `close()`. */
export type FinalReason =
  'replaced' | 'expired' | 'kicked' | 'unknown-room' | 'bad-token' | 'room-full' | 'left';

export type SocketStatus =
  | { kind: 'idle' }
  | { kind: 'connecting'; failures: number }
  | { kind: 'open' }
  /** Dropped; the next try is at `retryAt` (ms since the epoch). */
  | { kind: 'waiting'; failures: number; retryAt: number }
  | { kind: 'closed'; reason: FinalReason };

export interface SocketSnapshot {
  status: SocketStatus;
  /** The newest view, kept while reconnecting so the screen can stay put. */
  room: RoomView | null;
}

/** The final reason for a close code, or null when the client should try again. */
export function finalReason(code: number, reason: string): FinalReason | null {
  switch (code) {
    case CLOSE_REPLACED:
      return 'replaced';
    case CLOSE_EXPIRED:
      return 'expired';
    case CLOSE_KICKED:
      return 'kicked';
    case CLOSE_UNKNOWN_ROOM:
      return 'unknown-room';
    case CLOSE_REFUSED:
      return reason === 'room-full' ? 'room-full' : 'bad-token';
    default:
      return null;
  }
}

const SERVER_TYPES = new Set(['state', 'error', 'hintWarning']);

/** A server message, or null for anything else (which is ignored). */
export function parseServerMessage(data: unknown): ServerMessage | null {
  if (typeof data !== 'string') return null;
  try {
    const value: unknown = JSON.parse(data);
    if (!value || typeof value !== 'object' || !('t' in value)) return null;
    if (typeof value.t !== 'string' || !SERVER_TYPES.has(value.t)) return null;
    if (value.t === 'state' && !('room' in value && value.room && typeof value.room === 'object')) {
      return null;
    }
    return value as ServerMessage;
  } catch {
    return null;
  }
}

/** The parts of a browser WebSocket used here, so tests can pass a fake. */
export type SocketLike = Pick<
  WebSocket,
  'readyState' | 'send' | 'close' | 'onopen' | 'onmessage' | 'onclose' | 'onerror'
>;
export type SocketFactory = (url: string) => SocketLike;

export class RoomSocket {
  private ws: SocketLike | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private failures = 0;
  private snapshot: SocketSnapshot = { status: { kind: 'idle' }, room: null };
  private readonly listeners = new Set<() => void>();
  private readonly messageListeners = new Set<(message: ServerMessage) => void>();

  constructor(
    private readonly url: string,
    private readonly createSocket: SocketFactory = (url) => new WebSocket(url),
    private readonly now: () => number = Date.now,
  ) {}

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = (): SocketSnapshot => this.snapshot;

  /** Every server message, as it comes: errors and warnings are events, not state. */
  onMessage(listener: (message: ServerMessage) => void): () => void {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  /** Starts connecting; also starts again after `close()` or a final close. */
  connect(): void {
    if (this.ws || this.timer !== undefined) return;
    this.failures = 0;
    this.dial();
  }

  /** Skips the wait, e.g. when the network comes back or the page is shown again. */
  retryNow(): void {
    if (this.timer === undefined) return;
    clearTimeout(this.timer);
    this.dial();
  }

  /** Sends when open; returns false otherwise. A move is never queued for later. */
  send(message: ClientMessage): boolean {
    const ws = this.ws;
    if (!ws || ws.readyState !== OPEN || this.snapshot.status.kind !== 'open') return false;
    ws.send(JSON.stringify(message));
    return true;
  }

  /** Leaves: closes the socket and stops reconnecting. */
  close(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      detach(ws);
      ws.close(1000, 'left');
    }
    this.set({ status: { kind: 'closed', reason: 'left' } });
  }

  private dial(): void {
    this.timer = undefined;
    const ws = this.createSocket(this.url);
    this.ws = ws;
    this.set({ status: { kind: 'connecting', failures: this.failures } });

    ws.onopen = () => {
      if (ws === this.ws) this.set({ status: { kind: 'open' } });
    };
    ws.onmessage = (event) => {
      if (ws !== this.ws) return;
      const message = parseServerMessage(event.data);
      if (!message) return;
      if (message.t === 'state') {
        // The first view proves the room took us; a socket that opens and drops at once
        // keeps backing off.
        this.failures = 0;
        this.set({ room: message.room });
      }
      for (const listener of this.messageListeners) listener(message);
    };
    // An error is always followed by a close, which does the work.
    ws.onerror = null;
    ws.onclose = (event) => {
      if (ws !== this.ws) return;
      this.ws = null;
      detach(ws);
      const final = finalReason(event.code, event.reason);
      if (final) return this.set({ status: { kind: 'closed', reason: final } });
      this.failures += 1;
      const delay = backoffMs(this.failures);
      this.set({
        status: { kind: 'waiting', failures: this.failures, retryAt: this.now() + delay },
      });
      this.timer = setTimeout(() => this.dial(), delay);
    };
  }

  private set(patch: Partial<SocketSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }
}

function detach(ws: SocketLike): void {
  ws.onopen = null;
  ws.onmessage = null;
  ws.onclose = null;
  ws.onerror = null;
}
