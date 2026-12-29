// SPDX-License-Identifier: AGPL-3.0-only

import { DurableObject } from 'cloudflare:workers';
import { STATS_KEEP_DAYS } from '@hintuition/shared';
import type { StatsSummary } from '@hintuition/shared';
import { daysBefore, STATS_PER_DAY, utcDay } from './stats.ts';

/** One day's totals, kept as one row. */
export interface StatsDay {
  total: number;
  /** `statKey` → count. */
  counts: Record<string, number>;
  /** Country → visits, apart from every other label. */
  countries: Record<string, number>;
}

const PREFIX = 'day:';
/** The most keys that storage deletes in one call. */
const DELETE_MAX = 128;

/**
 * The visitor counter's totals (D-34): one instance, one row per UTC day. No timer and no alarm,
 * so it sleeps between visits.
 */
export class StatsDO extends DurableObject<Env> {
  /** The days read or counted since the object woke, so the stats page costs few rows. */
  private readonly days = new Map<string, StatsDay>();
  private allRead = false;

  /** Adds one. False when today is full: nothing more counts until 00:00 UTC. */
  async count(key: string, country: string | null): Promise<boolean> {
    const today = utcDay(Date.now());
    const day = this.days.get(today) ?? (await this.openDay(today));
    if (day.total >= STATS_PER_DAY) return false;
    day.total += 1;
    day.counts[key] = (day.counts[key] ?? 0) + 1;
    if (country) day.countries[country] = (day.countries[country] ?? 0) + 1;
    await this.ctx.storage.put(PREFIX + today, day);
    return true;
  }

  async summary(days: number): Promise<StatsSummary> {
    if (!this.allRead) {
      for (const [key, day] of await this.ctx.storage.list<StatsDay>({ prefix: PREFIX })) {
        this.days.set(key.slice(PREFIX.length), day);
      }
      this.allRead = true;
    }
    const to = utcDay(Date.now());
    const from = daysBefore(to, days - 1);
    const oldest = daysBefore(to, STATS_KEEP_DAYS - 1);
    const kept = [...this.days].filter(([date]) => date >= oldest).sort();
    const countries: Record<string, number> = {};
    const inPeriod = kept.filter(([date]) => date >= from);
    for (const [, day] of inPeriod) {
      for (const [country, visits] of Object.entries(day.countries)) {
        countries[country] = (countries[country] ?? 0) + visits;
      }
    }
    return {
      from,
      to,
      since: kept[0]?.[0] ?? null,
      days: Object.fromEntries(inPeriod.map(([date, day]) => [date, day.counts])),
      countries,
      full: (this.days.get(to)?.total ?? 0) >= STATS_PER_DAY,
    };
  }

  private async openDay(today: string): Promise<StatsDay> {
    const stored = await this.ctx.storage.get<StatsDay>(PREFIX + today);
    const day = stored ?? { total: 0, counts: {}, countries: {} };
    this.days.set(today, day);
    if (!stored) await this.dropOldDays(today);
    return day;
  }

  /** The first count of a day deletes what is past its time, usually one row. */
  private async dropOldDays(today: string): Promise<void> {
    const end = PREFIX + daysBefore(today, STATS_KEEP_DAYS - 1);
    const old = await this.ctx.storage.list({ start: PREFIX, end, limit: DELETE_MAX });
    if (old.size === 0) return;
    await this.ctx.storage.delete([...old.keys()]);
    for (const key of old.keys()) this.days.delete(key.slice(PREFIX.length));
  }
}
