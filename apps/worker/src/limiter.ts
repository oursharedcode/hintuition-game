// SPDX-License-Identifier: AGPL-3.0-only

import { DurableObject } from 'cloudflare:workers';
import { OPENINGS_PER_MINUTE, WRONG_CODES_PER_MINUTE } from './openings.ts';
import { MinuteMeter } from './stats.ts';
import { takeSlot, WINDOW_MS } from './window.ts';

/** An instance counts for one caller, so its meters need no address. */
const CALLER = '';

/**
 * One instance per hashed IP, or per hashed home network for the rooms opened by their code. All
 * running copies of the Worker ask the same one, so its counts hold for them together.
 */
export class RateLimiterDO extends DurableObject<Env> {
  /** In memory alone and never stored: an instance forgets them when it is left alone for 10 s. */
  private readonly openings = new MinuteMeter(OPENINGS_PER_MINUTE);
  private readonly wrongCodes = new MinuteMeter(WRONG_CODES_PER_MINUTE);

  /** Whether one more room may be made. The times are stored until an hour after the last room. */
  async take(): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
    const now = Date.now();
    const result = takeSlot((await this.ctx.storage.get<number[]>('times')) ?? [], now);
    if (!result.ok) return result;
    await this.ctx.storage.put('times', result.times);
    await this.ctx.storage.setAlarm(now + WINDOW_MS);
    return { ok: true };
  }

  /** Counts one opening of a room by its code, and says whether it may go on (D-49). */
  takeOpening(): boolean {
    const now = Date.now();
    // Wrong codes sent all at once pass the first check together: then the second one holds them.
    return !this.wrongCodes.spent(CALLER, now) && this.openings.allow(CALLER, now);
  }

  /** The room that was asked for does not exist. */
  countWrongCode(): void {
    this.wrongCodes.allow(CALLER, Date.now());
  }

  override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}
