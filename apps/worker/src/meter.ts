// SPDX-License-Identifier: AGPL-3.0-only
import { MESSAGES_PER_SEC } from '@hintuition/shared';

/** One socket's count of messages in the current second. */
export interface Meter {
  start: number;
  count: number;
}

export type Counted = { meter: Meter; ok: boolean; /** The first one refused. */ first: boolean };

export function countMessage(meter: Meter | undefined, now: number): Counted {
  const fresh = !meter || now - meter.start >= 1000;
  const next = fresh ? { start: now, count: 1 } : { start: meter.start, count: meter.count + 1 };
  return {
    meter: next,
    ok: next.count <= MESSAGES_PER_SEC,
    first: next.count === MESSAGES_PER_SEC + 1,
  };
}
