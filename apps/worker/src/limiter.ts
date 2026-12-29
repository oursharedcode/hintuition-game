// SPDX-License-Identifier: AGPL-3.0-only

import { DurableObject } from 'cloudflare:workers';
import { takeSlot, WINDOW_MS } from './window.ts';

/** One instance per hashed IP. It forgets everything an hour after the last room. */
export class RateLimiterDO extends DurableObject<Env> {
  async take(): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
    const now = Date.now();
    const result = takeSlot((await this.ctx.storage.get<number[]>('times')) ?? [], now);
    if (!result.ok) return result;
    await this.ctx.storage.put('times', result.times);
    await this.ctx.storage.setAlarm(now + WINDOW_MS);
    return { ok: true };
  }

  override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}
