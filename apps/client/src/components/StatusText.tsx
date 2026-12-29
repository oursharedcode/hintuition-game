// SPDX-License-Identifier: AGPL-3.0-only

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SocketStatus } from '../net/socket.ts';

/** The connection in words, with a countdown to the next try. */
export function StatusText({ status }: { status: SocketStatus }) {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (status.kind !== 'waiting') return;
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [status]);

  switch (status.kind) {
    case 'waiting':
      return t('socket.waiting', {
        seconds: Math.max(1, Math.ceil((status.retryAt - now) / 1000)),
      });
    case 'closed':
      return t(`socket.closed.${status.reason}`);
    default:
      return t(`socket.${status.kind}`);
  }
}
