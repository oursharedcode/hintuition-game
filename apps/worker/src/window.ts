// SPDX-License-Identifier: AGPL-3.0-only

/** Room creations allowed per IP (HN-NET-4). */
export const ROOM_LIMIT = 10;
export const WINDOW_MS = 60 * 60 * 1000;

export type Take = { ok: true; times: number[] } | { ok: false; retryAfterSec: number };

/** A rolling window: `times` are the earlier creations, oldest first. */
export function takeSlot(times: readonly number[], now: number): Take {
  const recent = times.filter((time) => time > now - WINDOW_MS);
  if (recent.length >= ROOM_LIMIT) {
    return { ok: false, retryAfterSec: Math.ceil((recent[0]! + WINDOW_MS - now) / 1000) };
  }
  return { ok: true, times: [...recent, now] };
}
