// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { statKey, type StatEvent, type StatsSummary } from '@hintuition/shared';
import {
  axisTop,
  countryRows,
  daily,
  daysBetween,
  drawnDays,
  isSummary,
  rowsOf,
  share,
  spread,
  tint,
  total,
  totalsBy,
} from './data.ts';

/** A summary with one count of each step given, and the visits of each country. */
function summaryOf(
  counts: readonly (readonly [day: string, event: StatEvent, n: number])[],
  extra: Partial<StatsSummary> = {},
): StatsSummary {
  const days: StatsSummary['days'] = {};
  for (const [day, event, n] of counts) (days[day] ??= {})[statKey(event)] = n;
  return {
    from: '2026-12-01',
    to: '2026-12-30',
    since: '2026-12-26',
    days,
    countries: {},
    full: false,
    ...extra,
  };
}

const visit = (
  lang: 'en' | 'ru' | 'he',
  from: 'direct' | 'invite' | 'search',
  screen: 'phone' | 'larger',
): StatEvent => ({ e: 'visit', lang, from, screen });

const SUMMARY = summaryOf([
  ['2026-12-26', visit('en', 'direct', 'phone'), 3],
  ['2026-12-26', visit('ru', 'invite', 'phone'), 5],
  ['2026-12-26', { e: 'game', lang: 'ru', role: 'joined' }, 2],
  ['2026-12-28', visit('en', 'search', 'larger'), 4],
  ['2026-12-28', { e: 'room', lang: 'en', role: 'created' }, 1],
  ['2026-12-28', { e: 'gift', lang: 'en', way: 'kofi' }, 1],
  ['2026-12-28', { e: 'tv', lang: 'en' }, 2],
]);

describe('the counts behind the stats page (D-34)', () => {
  const rows = rowsOf(SUMMARY);

  it('reads every label back from the keys the server keeps', () => {
    expect(rows).toHaveLength(7);
    expect(rows[0]).toEqual({
      day: '2026-12-26',
      e: 'visit',
      lang: 'en',
      from: 'direct',
      screen: 'phone',
      n: 3,
    });
    expect(rows.find((row) => row.e === 'gift')).toMatchObject({ lang: 'en', way: 'kofi' });
  });

  it('reads the labels of bots, Support Author and Share, also an opening without a screen', () => {
    const later = rowsOf(
      summaryOf([
        ['2026-12-29', { e: 'bots', lang: 'en', people: 'several', level: 'hard' }, 2],
        ['2026-12-29', { e: 'withbots', lang: 'en', people: 'one', did: 'started' }, 5],
        ['2026-12-29', { e: 'withbots', lang: 'en', people: 'several', did: 'started' }, 6],
        ['2026-12-29', { e: 'withbots', lang: 'en', people: 'one', did: 'left' }, 1],
        ['2026-12-29', { e: 'support', lang: 'en', at: 'qr' }, 1],
        ['2026-12-29', { e: 'support', lang: 'en' }, 3],
        ['2026-12-29', { e: 'share', lang: 'ru', what: 'game' }, 4],
      ]),
    );
    expect(total(later, { e: 'bots', people: 'several', level: 'hard' })).toBe(2);
    expect(total(later, { e: 'withbots', did: 'started' })).toBe(11);
    expect(total(later, { e: 'withbots', did: 'left', people: 'one' })).toBe(1);
    expect(total(later, { e: 'withbots', did: 'finished' })).toBe(0);
    expect(total(later, { e: 'support' })).toBe(4);
    expect([...totalsBy(later, { e: 'support' }, 'at')]).toEqual([['qr', 1]]);
    expect([...totalsBy(later, { e: 'share' }, 'what')]).toEqual([['game', 4]]);
  });

  it('skips a step it does not know, and an empty count', () => {
    const odd = summaryOf([]);
    odd.days['2026-12-26'] = { 'later|en|x': 4, 'constructor|en': 1, 'tv|en': 0 };
    expect(rowsOf(odd)).toEqual([]);
  });

  it('sums the steps that match, whatever their other labels', () => {
    expect(total(rows, { e: 'visit' })).toBe(12);
    expect(total(rows, { e: 'visit', lang: 'en' })).toBe(7);
    expect(total(rows, { e: 'support' })).toBe(0);
  });

  it('splits a step by one label, the largest first', () => {
    expect([...totalsBy(rows, { e: 'visit' }, 'lang')]).toEqual([
      ['en', 7],
      ['ru', 5],
    ]);
    expect([...totalsBy(rows, { e: 'visit' }, 'screen')]).toEqual([
      ['phone', 8],
      ['larger', 4],
    ]);
    // A step without the label is left out rather than counted as "undefined".
    expect([...totalsBy(rows, {}, 'way')]).toEqual([['kofi', 1]]);
  });

  it('gives a number to every day, also to a day without visits', () => {
    const days = daysBetween('2026-12-26', '2026-12-28');
    expect(days).toEqual(['2026-12-26', '2026-12-27', '2026-12-28']);
    expect(daily(rows, { e: 'visit' }, days)).toEqual([8, 0, 4]);
  });

  it('crosses a month, a year and a leap day', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toHaveLength(4);
    expect(daysBetween('2028-02-28', '2028-03-01')).toContain('2028-02-29');
  });

  it('draws from the first day ever counted when the period began before it', () => {
    expect(drawnDays(SUMMARY)[0]).toBe('2026-12-26');
    expect(drawnDays({ ...SUMMARY, since: '2026-01-01' })[0]).toBe('2026-12-01');
    expect(drawnDays({ ...SUMMARY, since: null })).toHaveLength(30);
  });

  it('lists the countries with the most visits first and the unknown one last', () => {
    const summary = summaryOf([], { countries: { ZZ: 9, AU: 2, IL: 7, DE: 2, FR: 0 } });
    expect(countryRows(summary)).toEqual([
      ['IL', 7],
      ['AU', 2],
      ['DE', 2],
      ['ZZ', 9],
    ]);
  });

  it('knows a summary from any other answer', () => {
    expect(isSummary(SUMMARY)).toBe(true);
    expect(isSummary(summaryOf([], { since: null }))).toBe(true);
    for (const wrong of [
      null,
      'busy',
      {},
      { ...SUMMARY, days: null },
      { ...SUMMARY, days: { '2026-12-26': { 'tv|en': '4' } } },
      { ...SUMMARY, countries: undefined },
      { ...SUMMARY, since: 5 },
    ])
      expect(isSummary(wrong), JSON.stringify(wrong)).toBe(false);
  });

  it('has no share of nothing', () => {
    expect(share(1, 4)).toBe(0.25);
    expect(share(0, 0)).toBeNull();
  });
});

describe('the scales', () => {
  it('tops the axis at a round number whose half is whole too', () => {
    for (const [value, top] of [
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 4],
      [9, 10],
      [10, 10],
      [11, 20],
      [21, 30],
      [41, 50],
      [81, 100],
      [250, 300],
      [4100, 5000],
    ] as const)
      expect(axisTop(value), String(value)).toBe(top);
  });

  it('spreads the dates under the axis from the first to the last', () => {
    expect(spread(1, 3)).toEqual([0]);
    expect(spread(3, 3)).toEqual([0, 1, 2]);
    expect(spread(30, 3)).toEqual([0, 15, 29]);
    expect(spread(365, 5)).toEqual([0, 91, 182, 273, 364]);
  });

  it('gives one visit a pale blue and the most visits the full one', () => {
    expect(tint(1, 1)).toBe(100);
    expect(tint(1, 500)).toBe(30);
    expect(tint(500, 500)).toBe(100);
    expect(tint(20, 500)).toBeGreaterThan(tint(5, 500));
  });
});
