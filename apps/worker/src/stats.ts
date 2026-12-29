// SPDX-License-Identifier: AGPL-3.0-only
//
// The plain parts of the visitor counter (D-34): who counts, on which day, and how often.

import { NOT_KNOWN, STATS_KEEP_DAYS } from '@hintuition/shared';
import { sha256Hex } from './hash.ts';

/**
 * Events counted in a UTC day. Each one writes a row, and the Free plan's 100,000 rows a day are
 * shared with the rooms: past that, no room could start (design §10).
 */
export const STATS_PER_DAY = 10_000;
/** Calls to the counter allowed per address in a minute (HN-NET-4). */
export const STATS_PER_MINUTE = 60;
/** Wrong passwords for the stats page allowed per address in a minute (D-39). */
export const STATS_WRONG_PER_MINUTE = 5;

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAYS = 30;

const BOT_AGENT =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|whatsapp|vkshare|curl|wget|python|httpclient|okhttp|go-http|node-fetch|axios|java\/|phantom|selenium|puppeteer|playwright/i;

/** Crawlers, link previews and scripts: none of them is a visit. Cubot is a make of phone. */
export const isBotAgent = (agent: string | null): boolean =>
  !agent || BOT_AGENT.test(agent.replace(/cubot/gi, ''));

export const utcDay = (at: number): string => new Date(at).toISOString().slice(0, 10);

/** The day `count` days before `day`. */
export const daysBefore = (day: string, count: number): string =>
  utcDay(Date.parse(day) - count * DAY_MS);

/** The two-letter country the network gives, or "not known": also for Tor and for no data. */
export const countryOf = (raw: unknown): string =>
  typeof raw === 'string' && /^[A-Z]{2}$/.test(raw) && raw !== 'XX' ? raw : NOT_KNOWN;

/** The period asked for, `?days=`: 30 unless it is a number, and never more than we keep. */
export function summaryDays(raw: string | null): number {
  if (!raw || !/^\d{1,6}$/.test(raw)) return DEFAULT_DAYS;
  return Math.min(Math.max(Number(raw), 1), STATS_KEEP_DAYS);
}

/** Calls by address in the current minute. It lives in memory only and is never stored. */
export class MinuteMeter {
  private minute = 0;
  private readonly calls = new Map<string, number>();

  constructor(private readonly limit = STATS_PER_MINUTE) {}

  /** Counts one call, and says whether the address is still within its minute's limit. */
  allow(address: string, now: number): boolean {
    this.turn(now);
    const calls = (this.calls.get(address) ?? 0) + 1;
    this.calls.set(address, calls);
    return calls <= this.limit;
  }

  /** Whether the address has used up this minute, without counting a call. */
  spent(address: string, now: number): boolean {
    this.turn(now);
    return (this.calls.get(address) ?? 0) >= this.limit;
  }

  private turn(now: number): void {
    const minute = Math.floor(now / 60_000);
    if (minute === this.minute) return;
    this.minute = minute;
    this.calls.clear();
  }
}

/**
 * Whether `given` is the password of the stats page (D-39). No password set means no way in.
 * Both are hashed first and every character of the hashes is looked at, so the time it takes
 * says nothing about how much of a guess was right.
 */
export async function isStatsPassword(
  given: string,
  password: string | undefined,
): Promise<boolean> {
  if (!password) return false;
  const [ours, theirs] = await Promise.all([sha256Hex(password), sha256Hex(given)]);
  let differing = 0;
  for (let i = 0; i < ours.length; i++) differing |= ours.charCodeAt(i) ^ theirs.charCodeAt(i);
  return differing === 0;
}
