// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { RoomSocket, type SocketSnapshot } from './socket.ts';

const IDLE: SocketSnapshot = { status: { kind: 'idle' }, room: null };
const noSubscribe = () => () => {};
const idle = () => IDLE;

/**
 * A room socket for as long as the component shows `url`; null `url` means none. It tries again
 * at once when the network comes back or the page is shown again (phones drop sockets in the
 * background).
 */
export function useRoomSocket(url: string | null): {
  socket: RoomSocket | null;
} & SocketSnapshot {
  const socket = useMemo(() => (url ? new RoomSocket(url) : null), [url]);

  useEffect(() => {
    if (!socket) return;
    // Dialled a tick later, so that a mount React undoes at once (StrictMode) sends nothing: two
    // upgrades sent together can reach the room out of order, and the live one is then "replaced".
    const dial = setTimeout(() => socket.connect(), 0);
    const retry = () => {
      if (document.visibilityState === 'visible') socket.retryNow();
    };
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', retry);
    return () => {
      clearTimeout(dial);
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', retry);
      socket.close();
    };
  }, [socket]);

  const snapshot = useSyncExternalStore(
    socket ? socket.subscribe : noSubscribe,
    socket ? socket.getSnapshot : idle,
  );
  return { socket, ...snapshot };
}
