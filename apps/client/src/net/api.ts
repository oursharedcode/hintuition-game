// SPDX-License-Identifier: AGPL-3.0-only
//
// The room server's address (design §1). A build must set VITE_API_URL (vite.config.ts fails
// without it); only the dev server falls back to the local `wrangler dev`.

import { createRoomResponse, DEV_PORTS } from '@hintuition/shared';
import type { CreateRoomRequest, CreateRoomResponse } from '@hintuition/shared';
import type { Identity } from './session.ts';

const DEV_API = `http://127.0.0.1:${DEV_PORTS.worker}`;

/** The HTTP origin of the room server, with no trailing slash. */
export const API_URL: string = (import.meta.env.VITE_API_URL ?? DEV_API).replace(/\/+$/, '');

/** The same server for WebSockets: http → ws, https → wss. */
export const WS_URL: string = API_URL.replace(/^http/, 'ws');

/** A player's socket (with their id and token) or a Board screen's, which needs none. */
export function roomSocketUrl(code: string, who: Identity | 'board', base = WS_URL): string {
  const query =
    who === 'board'
      ? new URLSearchParams({ view: 'board' })
      : new URLSearchParams({ playerId: who.playerId, token: who.token });
  return `${base}/rooms/${encodeURIComponent(code)}/ws?${query}`;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** The server's error code, e.g. `rate-limited`, or `network` when there was no answer. */
    readonly code: string,
    /** From a 429's Retry-After header. */
    readonly retryAfterSec?: number,
  ) {
    super(`${status} ${code}`);
  }
}

/** POST /rooms (design §5): makes a room with the caller as host. */
export async function createRoom(
  body: CreateRoomRequest,
  base = API_URL,
): Promise<CreateRoomResponse> {
  let res: Response;
  try {
    res = await fetch(`${base}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const data: unknown = await res.json().catch(() => null);
  if (res.status === 201) {
    const parsed = createRoomResponse.safeParse(data);
    if (parsed.success) return parsed.data;
    throw new ApiError(res.status, 'bad-response');
  }
  const code =
    data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
      ? data.error
      : 'unknown';
  const retry = Number(res.headers.get('Retry-After'));
  throw new ApiError(res.status, code, Number.isFinite(retry) && retry > 0 ? retry : undefined);
}
