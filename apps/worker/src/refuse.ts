// SPDX-License-Identifier: AGPL-3.0-only
//
// A browser cannot read the HTTP status of a refused WebSocket upgrade: it only sees close code
// 1006, the same as a network drop, and would retry for ever. So a refusal opens the socket and
// closes it at once with a code and reason the client can read (design §5).

import { CLOSE_REFUSED, CLOSE_UNKNOWN_ROOM } from '@hintuition/shared';
import type { SocketRefusal } from '@hintuition/shared';

/** Tells the Worker that a room's answer was "no such room", so that it can count wrong codes. */
const UNKNOWN_ROOM_HEADER = 'X-Unknown-Room';

function openAndClose(code: number, reason: string, headers: HeadersInit = {}): Response {
  const { 0: client, 1: server } = new WebSocketPair();
  // A plain accept, not the hibernation API: this socket never joins the room.
  server.accept();
  server.close(code, reason);
  return new Response(null, { status: 101, webSocket: client, headers });
}

export const unknownRoom = (): Response =>
  openAndClose(CLOSE_UNKNOWN_ROOM, 'unknown-room', { [UNKNOWN_ROOM_HEADER]: '1' });

export const isUnknownRoom = (answer: Response): boolean => answer.headers.has(UNKNOWN_ROOM_HEADER);

export const refused = (reason: SocketRefusal): Response => openAndClose(CLOSE_REFUSED, reason);
