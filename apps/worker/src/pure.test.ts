// SPDX-License-Identifier: AGPL-3.0-only
//
// The parts of the Worker that run in plain Node. Tests inside workerd are T-2.6.

import { NOT_KNOWN, ROOM_CODE_PATTERN, STATS_KEEP_DAYS } from '@hintuition/shared';
import { describe, expect, it } from 'vitest';
import { randomRoomCode } from './codes.ts';
import { hmacHex, randomToken, sha256Hex } from './hash.ts';
import { networkOf } from './openings.ts';
import { allowedOrigin } from './origin.ts';
import {
  countryOf,
  daysBefore,
  isBotAgent,
  isStatsPassword,
  MinuteMeter,
  STATS_PER_MINUTE,
  summaryDays,
  utcDay,
} from './stats.ts';
import { ROOM_LIMIT, takeSlot, WINDOW_MS } from './window.ts';

describe('allowedOrigin', () => {
  const list = 'https://www.oursharedcode.com, http://localhost:5230';

  it('accepts only exact entries', () => {
    expect(allowedOrigin('http://localhost:5230', list)).toBe('http://localhost:5230');
    expect(allowedOrigin('https://oursharedcode.com', list)).toBeNull();
    expect(allowedOrigin('https://www.oursharedcode.com.example', list)).toBeNull();
    expect(allowedOrigin(null, list)).toBeNull();
  });
});

describe('randomRoomCode', () => {
  it('makes well-formed codes', () => {
    for (let i = 0; i < 200; i++) expect(randomRoomCode()).toMatch(ROOM_CODE_PATTERN);
  });

  it('redraws the bytes that would favour the first letters', () => {
    const bytes = [240, 255, 0, 19, 20, 39, 239];
    expect(randomRoomCode(() => bytes.shift()!)).toBe('BZBZZ');
  });
});

describe('takeSlot', () => {
  it(`allows ${ROOM_LIMIT} in a window, then says when to retry`, () => {
    let times: number[] = [];
    for (let i = 0; i < ROOM_LIMIT; i++) {
      const take = takeSlot(times, i * 1000);
      if (!take.ok) throw new Error('refused too early');
      times = take.times;
    }
    expect(takeSlot(times, 10_000)).toEqual({ ok: false, retryAfterSec: 3590 });
  });

  it('frees a slot an hour after it was taken', () => {
    const times = Array.from({ length: ROOM_LIMIT }, (_, i) => i);
    const take = takeSlot(times, WINDOW_MS);
    expect(take.ok && take.times).toHaveLength(ROOM_LIMIT);
  });
});

describe('networkOf (HN-NET-4)', () => {
  it('counts an IPv4 address whole', () => {
    for (const address of ['203.0.113.7', '::ffff:203.0.113.7', 'unknown'])
      expect(networkOf(address)).toBe(address);
  });

  it('counts an IPv6 address by its home network, whichever zeros are left out', () => {
    for (const address of [
      '2001:db8:0:7:a:b:c:d',
      '2001:db8:0:7::1',
      '2001:db8:0:7::',
      '2001:db8::7:a:b:c:d',
    ])
      expect(networkOf(address), address).toBe('2001:db8:0:7');
    for (const address of ['2001:db8::1', '2001:db8::a:b:c:d', '2001:db8:0:0:1::'])
      expect(networkOf(address), address).toBe('2001:db8:0:0');
    expect(networkOf('::1')).toBe('0:0:0:0');
  });
});

describe('hashes', () => {
  it('matches the SHA-256 test vector', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('depends on the secret', async () => {
    expect(await hmacHex('a', '127.0.0.1')).not.toBe(await hmacHex('b', '127.0.0.1'));
  });

  it('makes long, different tokens', () => {
    expect(randomToken()).toMatch(/^[0-9a-f]{64}$/);
    expect(randomToken()).not.toBe(randomToken());
  });
});

describe('the visitor counter (D-34)', () => {
  it('tells crawlers, previews and scripts from people', () => {
    const people = [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0',
      'Mozilla/5.0 (Linux; Android 14; CUBOT NOTE 21) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36',
      'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/108.0.0.0 Safari/537.36 WebAppManager',
    ];
    const others = [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/143.0.0.0 Safari/537.36',
      'facebookexternalhit/1.1',
      'TelegramBot (like TwitterBot)',
      'WhatsApp/2.24.6.77 A',
      'curl/8.10.1',
      'python-requests/2.32',
      '',
      null,
    ];
    for (const agent of people) expect(isBotAgent(agent), agent).toBe(false);
    for (const agent of others) expect(isBotAgent(agent), String(agent)).toBe(true);
  });

  it('counts days in UTC', () => {
    expect(utcDay(Date.UTC(2027, 0, 1, 23, 59, 59, 999))).toBe('2027-01-01');
    expect(daysBefore('2027-01-01', 1)).toBe('2026-12-31');
    expect(daysBefore('2028-03-01', 1)).toBe('2028-02-29');
    expect(daysBefore('2027-01-01', 0)).toBe('2027-01-01');
  });

  it('takes a country only as two letters', () => {
    expect(countryOf('IL')).toBe('IL');
    for (const raw of ['T1', 'XX', 'il', 'ISR', '', null, undefined, 7]) {
      expect(countryOf(raw), String(raw)).toBe(NOT_KNOWN);
    }
  });

  it('reads the period asked for', () => {
    expect(summaryDays('7')).toBe(7);
    expect(summaryDays('0')).toBe(1);
    expect(summaryDays('99999')).toBe(STATS_KEEP_DAYS);
    for (const raw of [null, '', '-7', '7.5', '1e3', 'week']) expect(summaryDays(raw)).toBe(30);
  });

  it(`allows ${STATS_PER_MINUTE} calls per address in a minute`, () => {
    const meter = new MinuteMeter();
    const at = 60_000 * 1000;
    for (let i = 0; i < STATS_PER_MINUTE; i++) expect(meter.allow('a', at + i)).toBe(true);
    expect(meter.allow('a', at + 59_999)).toBe(false);
    expect(meter.allow('b', at + 59_999)).toBe(true);
    expect(meter.allow('a', at + 60_000)).toBe(true);
  });

  it('keeps a limit of its own, and tells a spent address without counting a call', () => {
    const meter = new MinuteMeter(2);
    const at = 60_000 * 1000;
    expect(meter.spent('a', at)).toBe(false);
    expect(meter.allow('a', at)).toBe(true);
    expect(meter.spent('a', at)).toBe(false);
    expect(meter.allow('a', at)).toBe(true);
    expect(meter.spent('a', at)).toBe(true);
    expect(meter.spent('a', at + 1)).toBe(true);
    expect(meter.spent('b', at)).toBe(false);
    expect(meter.spent('a', at + 60_000)).toBe(false);
  });

  it('knows the stats password, and lets nobody in when none is set', async () => {
    expect(await isStatsPassword('open sesame', 'open sesame')).toBe(true);
    expect(await isStatsPassword('пароль', 'пароль')).toBe(true);
    for (const guess of ['', 'open sesam', 'open sesame ', 'Open Sesame', 'пароль'])
      expect(await isStatsPassword(guess, 'open sesame'), guess).toBe(false);
    for (const none of [undefined, ''])
      for (const guess of ['', 'undefined', 'open sesame'])
        expect(await isStatsPassword(guess, none), guess).toBe(false);
  });
});
