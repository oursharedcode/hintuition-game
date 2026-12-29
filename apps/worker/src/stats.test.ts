// SPDX-License-Identifier: AGPL-3.0-only
/// <reference types="@cloudflare/vitest-plugin/types" />
//
// The visitor counter in workerd (D-34): what counts, what is refused, the limits, the password
// that the totals need (D-39), the period a summary covers and how long the totals are kept.
// Every test shares the one store, so each looks at what changed or at days of its own.

import { NOT_KNOWN, STATS_KEEP_DAYS } from '@hintuition/shared';
import type { StatsSummary } from '@hintuition/shared';
import { evictDurableObject, runInDurableObject } from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import {
  daysBefore,
  STATS_PER_DAY,
  STATS_PER_MINUTE,
  STATS_WRONG_PER_MINUTE,
  utcDay,
} from './stats.ts';
import type { StatsDay } from './stats-do.ts';

/** The site's, the only one on the allow-list that goes live (wrangler.jsonc). */
const ORIGIN = 'https://www.oursharedcode.com';
const PHONE =
  'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const VISIT = { e: 'visit', lang: 'en', from: 'direct', screen: 'phone' };
const VISIT_KEY = 'visit|en|direct|phone';
/** The stats page's password in tests (vitest.config.ts). */
const PASSWORD = 'test-password';

let ipCount = 0;
/** Each caller gets its own address, so the limit only bites where a test wants it to. */
const nextIp = (): string => `10.1.0.${++ipCount}`;

interface Caller {
  ip?: string;
  origin?: string | null;
  agent?: string;
  country?: string;
}

/** Sends what a browser's `sendBeacon` sends: text, with the page's Origin. */
function post(body: unknown, caller: Caller = {}): Promise<Response> {
  const { ip = nextIp(), origin = ORIGIN, agent = PHONE, country } = caller;
  const headers: Record<string, string> = {
    'Content-Type': 'text/plain;charset=UTF-8',
    'CF-Connecting-IP': ip,
    'User-Agent': agent,
  };
  if (origin) headers.Origin = origin;
  return exports.default.fetch(
    new Request('https://api.test/stats', {
      method: 'POST',
      headers,
      body: typeof body === 'string' ? body : JSON.stringify(body),
      cf: country ? { country } : {},
    }),
  );
}

/** A plain GET from one of our own pages. */
const get = (path: string): Promise<Response> =>
  exports.default.fetch(
    new Request(`https://api.test${path}`, {
      headers: { 'CF-Connecting-IP': nextIp(), Origin: ORIGIN },
    }),
  );

interface Reader {
  ip?: string;
  origin?: string | null;
  password?: string;
}

/** Asks for the totals as the stats page does: its password as text, with the page's Origin. */
function read(query = '', reader: Reader = {}): Promise<Response> {
  const { ip = nextIp(), origin = ORIGIN, password = PASSWORD } = reader;
  const headers: Record<string, string> = { 'CF-Connecting-IP': ip };
  if (origin) headers.Origin = origin;
  return exports.default.fetch(
    new Request(`https://api.test/stats/summary${query}`, {
      method: 'POST',
      headers,
      body: password,
    }),
  );
}

async function summary(query = ''): Promise<StatsSummary> {
  const res = await read(query);
  expect(res.status).toBe(200);
  return res.json();
}

const today = (): string => utcDay(Date.now());
const sum = (counts: Record<string, number> = {}): number =>
  Object.values(counts).reduce((all, n) => all + n, 0);

const store = () => env.STATS.get(env.STATS.idFromName('totals'));

/** Writes days as if they had been counted, or removes them, and wakes the store afresh. */
async function putDays(days: Record<string, StatsDay | null>): Promise<void> {
  await runInDurableObject(store(), async (_stats, state) => {
    for (const [date, day] of Object.entries(days)) {
      if (day) await state.storage.put(`day:${date}`, day);
      else await state.storage.delete(`day:${date}`);
    }
  });
  await evictDurableObject(store());
}

const storedDays = (): Promise<string[]> =>
  runInDurableObject(store(), async (_stats, state) => [
    ...(await state.storage.list({ prefix: 'day:' })).keys(),
  ]);

describe('POST /stats', () => {
  it('counts a visit, and its country apart from the other labels', async () => {
    const before = await summary();
    const res = await post(VISIT, { country: 'AU' });
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);

    const after = await summary();
    const day = after.days[today()]!;
    expect(day[VISIT_KEY]).toBe((before.days[today()]?.[VISIT_KEY] ?? 0) + 1);
    expect(sum(day)).toBe(sum(before.days[today()]) + 1);
    expect(after.countries.AU).toBe((before.countries.AU ?? 0) + 1);
    expect(sum(after.countries)).toBe(sum(before.countries) + 1);
    expect(Object.keys(day).join()).not.toContain('AU');
  });

  it('counts a later step without a country', async () => {
    const before = await summary();
    expect((await post({ e: 'game', lang: 'yo', role: 'joined' }, { country: 'NG' })).status).toBe(
      204,
    );
    const after = await summary();
    expect(after.days[today()]?.['game|yo|joined']).toBe(1);
    expect(after.countries).toEqual(before.countries);
  });

  it('counts a visit from nowhere known as such', async () => {
    const before = (await summary()).countries[NOT_KNOWN] ?? 0;
    for (const country of ['T1', 'XX', undefined]) await post(VISIT, { country });
    expect((await summary()).countries[NOT_KNOWN]).toBe(before + 3);
  });

  it('counts nothing from another site, a crawler, or a body that is not one of our steps', async () => {
    const before = await summary();
    expect((await post(VISIT, { origin: 'https://example.com' })).status).toBe(403);
    expect((await post(VISIT, { origin: null })).status).toBe(403);
    expect((await get('/stats')).status).toBe(405);
    // A crawler is not told that it did not count.
    expect((await post(VISIT, { agent: 'Googlebot/2.1' })).status).toBe(204);
    expect((await post(VISIT, { agent: '' })).status).toBe(204);
    const bad = [
      '',
      'visit',
      '{"e":"visit"',
      { ...VISIT, from: 'https://example.com' },
      { ...VISIT, room: 'BCDFG' },
      JSON.stringify(VISIT) + ' '.repeat(1024),
    ];
    for (const body of bad) {
      expect((await post(body)).status, JSON.stringify(body)).toBe(400);
    }
    expect(await summary()).toEqual(before);
  });

  it(`refuses an address after ${STATS_PER_MINUTE} calls in a minute, and no other`, async () => {
    const ip = nextIp();
    let last: Response;
    let calls = 0;
    // The minute may turn over on the way: then the count starts again, once.
    do {
      last = await post('not a step', { ip });
      calls++;
    } while (last.status === 400 && calls <= 2 * STATS_PER_MINUTE + 1);
    expect(last.status).toBe(429);
    expect(calls).toBeGreaterThan(STATS_PER_MINUTE);
    expect(last.headers.get('Retry-After')).toBe('60');
    expect((await read('', { ip })).status).toBe(429);
    expect((await post('not a step')).status).toBe(400);
  });
});

describe('POST /stats/summary', () => {
  it('answers our own page with the password, never cached and hidden from search engines', async () => {
    const res = await read();
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect((await read('', { origin: 'https://example.com' })).status).toBe(403);
    expect((await read('', { origin: null })).status).toBe(403);
    expect((await get('/stats/summary')).status).toBe(405);
  });

  it('gives no number without the password', async () => {
    const guesses = ['', 'test-passwor', 'test-password ', 'Test-Password', 'x'.repeat(2000)];
    for (const password of guesses) {
      const res = await read('', { password });
      expect(res.status, password.slice(0, 20)).toBe(401);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
      expect(await res.json()).toEqual({ error: 'wrong-password' });
    }
  });

  it(`shuts an address out after ${STATS_WRONG_PER_MINUTE} wrong passwords in a minute, and no other`, async () => {
    const ip = nextIp();
    let last: Response;
    let tries = 0;
    // The minute may turn over on the way: then the count starts again, once.
    do {
      last = await read('', { ip, password: 'a guess' });
      tries++;
    } while (last.status === 401 && tries <= 2 * STATS_WRONG_PER_MINUTE + 1);
    expect(last.status).toBe(429);
    expect(tries).toBeGreaterThan(STATS_WRONG_PER_MINUTE);
    // The right password waits out the minute too.
    expect((await read('', { ip })).status).toBe(429);
    expect((await read()).status).toBe(200);
  });

  it('adds up the days of the period, and says when counting began', async () => {
    const [week, month, start] = [6, 7, 200].map((back) => daysBefore(today(), back)) as [
      string,
      string,
      string,
    ];
    const visits = (n: number): StatsDay => ({
      total: n,
      counts: { 'visit|hi|social|phone': n },
      countries: { IS: n },
    });
    await putDays({ [week]: visits(2), [month]: visits(3), [start]: visits(5) });

    const seven = await summary('?days=7');
    expect([seven.from, seven.to]).toEqual([week, today()]);
    expect(seven.days[week]).toEqual({ 'visit|hi|social|phone': 2 });
    expect(seven.days[month]).toBeUndefined();
    expect(seven.countries.IS).toBe(2);
    expect(seven.since).toBe(start);

    expect((await summary()).countries.IS).toBe(5);
    expect((await summary('?days=365')).countries.IS).toBe(10);
  });
});

describe('the store', () => {
  it('keeps its totals when it sleeps between two visits', async () => {
    const step = { e: 'support', lang: 'sw' };
    await post(step);
    await evictDurableObject(store());
    await post(step);
    expect((await summary()).days[today()]?.['support|sw']).toBe(2);
  });

  it(`drops a day after ${STATS_KEEP_DAYS} days, at the first count of a new day`, async () => {
    const last = daysBefore(today(), STATS_KEEP_DAYS - 1);
    const old = [STATS_KEEP_DAYS, STATS_KEEP_DAYS + 30].map((back) => daysBefore(today(), back));
    const day: StatsDay = { total: 1, counts: { 'tv|en': 1 }, countries: {} };
    await putDays({ [old[0]!]: day, [old[1]!]: day, [last]: day, [today()]: null });
    // Too old to show, also before they are deleted.
    expect((await summary('?days=9999')).since).toBe(last);

    await post(VISIT);
    const kept = await storedDays();
    expect(kept).toContain(`day:${last}`);
    expect(kept).toContain(`day:${today()}`);
    for (const date of old) expect(kept).not.toContain(`day:${date}`);
    expect((await summary('?days=400')).days[last]).toEqual({ 'tv|en': 1 });
  });

  // Last: this Worker now knows that today is full.
  it(`stops at ${STATS_PER_DAY} events a day, and says so`, async () => {
    const day: StatsDay = { total: STATS_PER_DAY - 1, counts: { 'tv|en': 1 }, countries: {} };
    await putDays({ [today()]: day });
    expect((await summary()).full).toBe(false);
    await post(VISIT);
    const full = await summary();
    expect(full.full).toBe(true);
    expect(full.days[today()]).toEqual({ 'tv|en': 1, [VISIT_KEY]: 1 });

    for (let i = 0; i < 2; i++) expect((await post(VISIT)).status).toBe(204);
    expect(await summary()).toEqual(full);
  });
});
