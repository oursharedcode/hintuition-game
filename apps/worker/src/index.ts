// SPDX-License-Identifier: AGPL-3.0-only
//
// Hintuition room server entry: routes, the Origin allow-list (HN-NET-3), room creation and the
// WebSocket route with their rate limits (HN-ROOM-1, HN-NET-4), and the visitor counter (D-34).

import {
  BOT_LANGS,
  createRoomRequest,
  ROOM_CODE_PATTERN,
  statEvent,
  statKey,
  WORD_LANGS,
  wordLangFor,
} from '@hintuition/shared';
import type { CreateRoomResponse } from '@hintuition/shared';
import { randomRoomCode } from './codes.ts';
import { hmacHex, randomToken, sha256Hex } from './hash.ts';
import { networkOf } from './openings.ts';
import { allowedOrigin } from './origin.ts';
import { isUnknownRoom, unknownRoom } from './refuse.ts';
import {
  countryOf,
  isBotAgent,
  isStatsPassword,
  MinuteMeter,
  STATS_WRONG_PER_MINUTE,
  summaryDays,
  utcDay,
} from './stats.ts';

export { RateLimiterDO } from './limiter.ts';
export { RoomDO } from './room.ts';
export { StatsDO } from './stats-do.ts';

const MAX_BODY_CHARS = 1024;
const CLAIM_TRIES = 5;
/** The routes a page of the game posts to. */
const POSTED = new Set(['/rooms', '/stats', '/stats/summary']);

const statsMeter = new MinuteMeter();
/** Wrong passwords for the stats page, by address (D-39). */
const wrongMeter = new MinuteMeter(STATS_WRONG_PER_MINUTE);
/** The UTC day whose limit is reached: the counter need not be asked again. */
let fullDay = '';

function json(
  body: unknown,
  origin: string | null,
  status = 200,
  extra: Record<string, string> = {},
): Response {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...extra };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(body), { status, headers });
}

/** Browsers ask this before a JSON POST from another origin. */
function preflight(origin: string): Response {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  });
}

/** Any of the shared package's schemas. */
interface Schema<T> {
  safeParse(value: unknown): { success: true; data: T } | { success: false };
}

async function readBody<T>(request: Request, schema: Schema<T>): Promise<T | null> {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const addressOf = (request: Request): string =>
  request.headers.get('CF-Connecting-IP') ?? 'unknown';

/** For the limits that count by the minute. */
const tooManyCalls = (origin: string | null): Response =>
  json({ error: 'rate-limited' }, origin, 429, { 'Retry-After': '60' });

/** The one object that counts for this caller. Its name is a hash: the address is never kept. */
const limiterOf = (env: Env, hashedIp: string) => env.LIMITER.get(env.LIMITER.idFromName(hashedIp));

async function createRoom(request: Request, env: Env, origin: string): Promise<Response> {
  const body = await readBody(request, createRoomRequest);
  if (!body) return json({ error: 'bad-request' }, origin, 400);
  if (!env.IP_SALT) return json({ error: 'server-misconfigured' }, origin, 500);

  const slot = await limiterOf(env, await hmacHex(env.IP_SALT, addressOf(request))).take();
  if (!slot.ok) {
    return json({ error: 'rate-limited' }, origin, 429, {
      'Retry-After': String(slot.retryAfterSec),
    });
  }

  const playerId = crypto.randomUUID();
  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const { name, uiLang, practice } = body;
  const wordLang = wordLangFor(uiLang, practice ? BOT_LANGS : WORD_LANGS);
  for (let i = 0; i < CLAIM_TRIES; i++) {
    const code = randomRoomCode();
    const room = env.ROOM.get(env.ROOM.idFromName(code));
    if (await room.claim({ code, playerId, name, tokenHash, wordLang, practice })) {
      const reply: CreateRoomResponse = { code, playerId, token };
      return json(reply, origin, 201);
    }
  }
  return json({ error: 'no-free-code' }, origin, 503);
}

/**
 * A player's or a Board screen's way into a room, by its code. Past a limit no room is asked, and
 * the right code is refused too, until the minute is over or the limiter has been left alone long
 * enough to forget (D-47, D-49). A browser cannot read this 429: the page takes it for a dropped
 * connection and tries again by itself (design §6).
 */
async function openRoom(
  request: Request,
  env: Env,
  origin: string,
  code: string,
): Promise<Response> {
  if (!env.IP_SALT) return json({ error: 'server-misconfigured' }, origin, 500);

  // This copy of the Worker cannot count for itself: Cloudflare runs many of them at once.
  const limiter = limiterOf(env, await hmacHex(env.IP_SALT, networkOf(addressOf(request))));
  if (!(await limiter.takeOpening())) return tooManyCalls(origin);
  const answer = await env.ROOM.get(env.ROOM.idFromName(code)).fetch(request);
  if (isUnknownRoom(answer)) await limiter.countWrongCode();
  return answer;
}

// ---- The visitor counter (D-34) -----------------------------------------------------------

const statsOf = (env: Env) => env.STATS.get(env.STATS.idFromName('totals'));

/** Both routes of the counter share one limit per address (HN-NET-4). */
const overStatsLimit = (request: Request): boolean =>
  !statsMeter.allow(addressOf(request), Date.now());

/** One step of one browser tab. A crawler is answered as if it had counted. */
async function countStat(request: Request, env: Env, origin: string): Promise<Response> {
  if (overStatsLimit(request)) return tooManyCalls(origin);
  const event = await readBody(request, statEvent);
  if (!event) return json({ error: 'bad-request' }, origin, 400);

  const today = utcDay(Date.now());
  if (today !== fullDay && !isBotAgent(request.headers.get('User-Agent'))) {
    const country = event.e === 'visit' ? countryOf(request.cf?.country) : null;
    if (!(await statsOf(env).count(statKey(event), country))) fullDay = today;
  }
  return new Response(null, {
    status: 204,
    headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' },
  });
}

const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

/**
 * The daily totals behind the stats page, for whoever sends its password as the request's text
 * (D-39). A few wrong ones shut an address out for the rest of the minute, the right one too.
 */
async function readStats(request: Request, env: Env, origin: string): Promise<Response> {
  if (overStatsLimit(request)) return tooManyCalls(origin);
  if (!env.STATS_PASSWORD) return json({ error: 'server-misconfigured' }, origin, 500, PRIVATE);

  const address = addressOf(request);
  const now = Date.now();
  if (wrongMeter.spent(address, now)) return tooManyCalls(origin);
  const given = await request.text();
  if (given.length > MAX_BODY_CHARS || !(await isStatsPassword(given, env.STATS_PASSWORD))) {
    wrongMeter.allow(address, now);
    return json({ error: 'wrong-password' }, origin, 401, PRIVATE);
  }

  const days = summaryDays(new URL(request.url).searchParams.get('days'));
  return json(await statsOf(env).summary(days), origin, 200, PRIVATE);
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const header = request.headers.get('Origin');
    const origin = allowedOrigin(header, env.ALLOWED_ORIGINS);

    if (header && !origin) return json({ error: 'origin-not-allowed' }, null, 403);

    if (request.method === 'GET' && pathname === '/health') {
      return json({ ok: true, service: 'hintuition-api' }, origin);
    }

    const socketCode = /^\/rooms\/([^/]+)\/ws$/.exec(pathname)?.[1];
    if (!POSTED.has(pathname) && socketCode === undefined) {
      return json({ error: 'not-found' }, origin, 404);
    }
    // Unlike the route above, these need an Origin.
    if (!origin) return json({ error: 'origin-not-allowed' }, null, 403);

    if (socketCode === undefined) {
      if (request.method === 'OPTIONS') return preflight(origin);
      if (request.method !== 'POST') return json({ error: 'method-not-allowed' }, origin, 405);
      if (pathname === '/stats') return countStat(request, env, origin);
      if (pathname === '/stats/summary') return readStats(request, env, origin);
      return createRoom(request, env, origin);
    }

    if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return json({ error: 'upgrade-required' }, origin, 426);
    }
    // A badly formed code can only be an unknown room, said in a way the browser can read.
    if (!ROOM_CODE_PATTERN.test(socketCode)) return unknownRoom();
    return openRoom(request, env, origin, socketCode);
  },
} satisfies ExportedHandler<Env>;
