// SPDX-License-Identifier: AGPL-3.0-only
//
// The counts behind the stats page (D-34), as `GET /stats/summary` sends them, turned into rows
// and summed. Pure functions with no DOM: view.ts draws the result. Only types come from the
// shared package, so the page carries none of the game and the game none of the page.

import type { StatEvent, StatsSummary } from '@hintuition/shared';

/** The names of a key's labels, in the order `statKey` writes them. */
const LABELS = {
  visit: ['lang', 'from', 'screen'],
  tv: ['lang'],
  room: ['lang', 'role'],
  game: ['lang', 'role'],
  bots: ['lang', 'people', 'level'],
  withbots: ['lang', 'people', 'did'],
  support: ['lang', 'at'],
  share: ['lang', 'what'],
  gift: ['lang', 'way'],
} as const satisfies Record<StatEvent['e'], readonly string[]>;

export type Label = (typeof LABELS)[StatEvent['e']][number];

/** One day's count of one step with one set of labels. */
export interface Row extends Partial<Record<Label, string>> {
  day: string;
  e: StatEvent['e'];
  n: number;
}
export type Match = Partial<Pick<Row, 'e' | Label>>;

const isCounts = (value: unknown): value is Record<string, number> =>
  typeof value === 'object' &&
  value !== null &&
  Object.values(value).every((n) => typeof n === 'number');

/** Whether an answer of the server is a summary this page can draw. */
export function isSummary(value: unknown): value is StatsSummary {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Partial<Record<keyof StatsSummary, unknown>>;
  return (
    typeof s.from === 'string' &&
    typeof s.to === 'string' &&
    (s.since === null || typeof s.since === 'string') &&
    typeof s.days === 'object' &&
    s.days !== null &&
    Object.values(s.days).every(isCounts) &&
    isCounts(s.countries)
  );
}

/** Every count as a row. A step this page does not know is skipped: the server may be newer. */
export function rowsOf(summary: StatsSummary): Row[] {
  const rows: Row[] = [];
  for (const [day, counts] of Object.entries(summary.days)) {
    for (const [key, n] of Object.entries(counts)) {
      const [e, ...values] = key.split('|');
      if (!e || !Object.hasOwn(LABELS, e) || n <= 0) continue;
      const row: Row = { day, e: e as StatEvent['e'], n };
      LABELS[row.e].forEach((label, i) => {
        row[label] = values[i];
      });
      rows.push(row);
    }
  }
  return rows;
}

const matches = (row: Row, match: Match): boolean =>
  Object.entries(match).every(([label, value]) => row[label as keyof Match] === value);

/** How many times the steps that match were counted. */
export function total(rows: readonly Row[], match: Match): number {
  return rows.reduce((sum, row) => (matches(row, match) ? sum + row.n : sum), 0);
}

/** The same count for each value of one label, the largest first. */
export function totalsBy(rows: readonly Row[], match: Match, by: Label): Map<string, number> {
  const sums = new Map<string, number>();
  for (const row of rows) {
    const value = row[by];
    if (value === undefined || !matches(row, match)) continue;
    sums.set(value, (sums.get(value) ?? 0) + row.n);
  }
  return new Map([...sums].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)));
}

/** Each UTC day from the first to the last, both included. */
export function daysBetween(from: string, to: string): string[] {
  const days: string[] = [];
  const last = Date.parse(to);
  for (let t = Date.parse(from); t <= last; t += 86_400_000)
    days.push(new Date(t).toISOString().slice(0, 10));
  return days;
}

/**
 * The days to draw: the whole period, or from the first day ever counted if that came later, so
 * the days before the counter was built do not look like days without visits.
 */
export function drawnDays({ from, to, since }: StatsSummary): string[] {
  return daysBetween(since !== null && since > from ? since : from, to);
}

/** The count of each day in turn. */
export function daily(rows: readonly Row[], match: Match, days: readonly string[]): number[] {
  const sums = new Map<string, number>();
  for (const row of rows)
    if (matches(row, match)) sums.set(row.day, (sums.get(row.day) ?? 0) + row.n);
  return days.map((day) => sums.get(day) ?? 0);
}

/** The country of a visit the network could not place: `NOT_KNOWN` in the shared package. */
export const NOT_KNOWN: typeof import('@hintuition/shared').NOT_KNOWN = 'ZZ';

/** The countries with visits, the most first; the visits from nowhere known come last. */
export function countryRows(summary: StatsSummary): [code: string, visits: number][] {
  return Object.entries(summary.countries)
    .filter(([, n]) => n > 0)
    .sort(
      ([a, x], [b, y]) =>
        Number(a === NOT_KNOWN) - Number(b === NOT_KNOWN) || y - x || (a < b ? -1 : 1),
    );
}

/** A part as a share of the whole, or null when there is no whole. */
export function share(part: number, whole: number): number | null {
  return whole > 0 ? part / whole : null;
}

/** The top of an axis that holds `value`: a round number that is even, so its half is whole too. */
export function axisTop(value: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  const tops = [1, 2, 3, 4, 5, 6, 8, 10].map((step) => step * power);
  return tops.find((top) => top >= value && top % 2 === 0) ?? 10 * power;
}

/** At most `count` places of `length`, evenly spread, the first and the last among them. */
export function spread(length: number, count: number): number[] {
  if (length <= count) return Array.from({ length }, (_, i) => i);
  return Array.from({ length: count }, (_, i) => Math.round((i * (length - 1)) / (count - 1)));
}

/**
 * How much blue a country gets, in per cent: 30 for one visit, 100 for the country with the most.
 * On a log scale, so that a few visits still show beside hundreds.
 */
export function tint(visits: number, most: number): number {
  return most > 1 ? Math.round(30 + (70 * Math.log(visits)) / Math.log(most)) : 100;
}
