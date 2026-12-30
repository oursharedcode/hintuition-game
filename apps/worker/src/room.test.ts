// SPDX-License-Identifier: AGPL-3.0-only
/// <reference types="@cloudflare/vitest-plugin/types" />
//
// The Worker and RoomDO in workerd (design §13): routes, Origin, the limits on making and opening
// rooms, a game over real sockets, reconnect, kick, Board screens, the alarm, games with bots and
// hibernation.

import {
  CLOSE_EXPIRED,
  CLOSE_KICKED,
  CLOSE_REFUSED,
  CLOSE_REPLACED,
  CLOSE_UNKNOWN_ROOM,
  createRoomResponse,
  MAX_BOARD_SCREENS,
  ROOM_CODE_PATTERN,
} from '@hintuition/shared';
import type {
  ClientMessage,
  CreateRoomResponse,
  Game,
  Practice,
  Role,
  RoomView,
  ServerMessage,
  Team,
} from '@hintuition/shared';
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AWAY_MS, BOT_RETRY_MS, HOST_GRACE_MS, ROOM_TTL_MS, type Stored } from './handle.ts';
import { hmacHex, randomToken } from './hash.ts';
import { OPENINGS_PER_MINUTE, WRONG_CODES_PER_MINUTE } from './openings.ts';
import { RoomDO } from './room.ts';
import { ROOM_LIMIT } from './window.ts';
import { WORD_LISTS } from './words/index.ts';

const BASE = 'https://api.test';
/** The site's: these tests run with the allow-list that goes live (wrangler.jsonc). */
const ORIGIN = 'https://www.oursharedcode.com';
const WAIT_MS = 3000;

let ipCount = 0;
/** Each room and socket gets its own IP, so a limit only bites where a test wants it to. */
const nextIp = (): string => `10.0.0.${++ipCount}`;

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  exports.default.fetch(new Request(`${BASE}${path}`, init));

function postRoom(
  ip: string,
  origin: string | null = ORIGIN,
  uiLang = 'en',
  practice?: Practice,
): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'CF-Connecting-IP': ip,
  };
  if (origin) headers.Origin = origin;
  return call('/rooms', {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: 'Ann', uiLang, practice }),
  });
}

async function createRoom(uiLang = 'en', practice?: Practice): Promise<CreateRoomResponse> {
  const res = await postRoom(nextIp(), ORIGIN, uiLang, practice);
  expect(res.status).toBe(201);
  return createRoomResponse.parse(await res.json());
}

const stubOf = (code: string): DurableObjectStub<RoomDO> => env.ROOM.get(env.ROOM.idFromName(code));

/** One client socket, with every message it was sent. */
class Client {
  readonly messages: ServerMessage[] = [];
  closeCode: number | undefined;
  closeReason: string | undefined;
  private waiters = new Set<() => void>();

  constructor(private readonly ws: WebSocket) {
    ws.accept();
    ws.addEventListener('message', (event) => {
      this.messages.push(JSON.parse(event.data as string) as ServerMessage);
      this.wake();
    });
    ws.addEventListener('close', (event) => {
      this.closeCode = event.code;
      this.closeReason = event.reason;
      this.wake();
    });
  }

  private wake(): void {
    for (const waiter of [...this.waiters]) waiter();
  }

  /** Resolves with the first defined value of `check`, now or after a later message. */
  until<T>(check: () => T | undefined, what: string): Promise<T> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiters.delete(attempt);
        reject(new Error(`timed out waiting for ${what}`));
      }, WAIT_MS);
      const attempt = (): void => {
        const value = check();
        if (value === undefined) return;
        this.waiters.delete(attempt);
        clearTimeout(timer);
        resolve(value);
      };
      this.waiters.add(attempt);
      attempt();
    });
  }

  latest(): RoomView | undefined {
    for (let i = this.messages.length - 1; i >= 0; i--) {
      const message = this.messages[i]!;
      if (message.t === 'state') return message.room;
    }
    return undefined;
  }

  /** The newest view, once it passes `test`. */
  view(test: (room: RoomView) => boolean = () => true, what = 'a view'): Promise<RoomView> {
    return this.until(() => {
      const room = this.latest();
      return room && test(room) ? room : undefined;
    }, what);
  }

  error(code: string): Promise<ServerMessage> {
    return this.until(
      () => this.messages.find((m) => m.t === 'error' && m.code === code),
      `error ${code}`,
    );
  }

  closed(): Promise<number> {
    return this.until(() => this.closeCode, 'close');
  }

  send(message: ClientMessage | string): void {
    this.ws.send(typeof message === 'string' ? message : JSON.stringify(message));
  }

  close(): void {
    this.ws.close(1000, 'bye');
  }
}

function socketRequest(
  code: string,
  query: string,
  origin: string | null = ORIGIN,
  ip = nextIp(),
): Promise<Response> {
  const headers: Record<string, string> = { Upgrade: 'websocket', 'CF-Connecting-IP': ip };
  if (origin) headers.Origin = origin;
  return call(`/rooms/${code}/ws?${query}`, { headers });
}

async function open(code: string, query: string, ip?: string): Promise<Client> {
  const res = await socketRequest(code, query, ORIGIN, ip);
  if (res.status !== 101) throw new Error(`socket refused: ${res.status} ${await res.text()}`);
  return new Client(res.webSocket!);
}

interface Who {
  playerId: string;
  token: string;
}

const newPlayer = (): Who => ({ playerId: crypto.randomUUID(), token: randomToken() });
const query = (who: Who): string => `playerId=${who.playerId}&token=${who.token}`;
const join = (code: string, who: Who): Promise<Client> => open(code, query(who));

/**
 * Asserts that the socket opens only to close at once with `code` and `reason`, and is sent
 * nothing first: a browser cannot read a refused upgrade's status (design §5).
 */
async function expectRefused(
  code: string,
  socketQuery: string,
  closeCode: number,
  reason: string,
  ip?: string,
): Promise<void> {
  const client = await open(code, socketQuery, ip);
  expect(await client.closed()).toBe(closeCode);
  expect(client.closeReason).toBe(reason);
  expect(client.messages).toEqual([]);
}

/** The secrets of the bots: when one moves, and before the end what its hints meant (HN-BOT-8). */
function expectNoBotSecrets(client: Client): void {
  for (const message of client.messages) {
    const sent = JSON.stringify(message);
    expect(sent).not.toContain('botMoveAt');
    if (message.t === 'state' && message.room.game?.phase !== 'over') {
      expect(sent).not.toContain('intended');
    }
  }
}

/**
 * Asserts that this socket never saw a card's kind before it was revealed (HN-NET-2), nor a secret
 * of the bots.
 */
function expectNoLeak(client: Client): void {
  expectNoBotSecrets(client);
  for (const message of client.messages) {
    if (message.t !== 'state' || !message.room.game) continue;
    const game = message.room.game;
    if (game.phase === 'over') continue;
    game.map.forEach((kind, i) => {
      if (game.revealed[i] === null) expect(kind).toBeNull();
    });
  }
}

interface Table {
  code: string;
  host: Who;
  people: Record<'blueHinter' | 'blueGuesser' | 'orangeHinter' | 'orangeGuesser', Client>;
  who: Record<'blueHinter' | 'blueGuesser' | 'orangeHinter' | 'orangeGuesser', Who>;
}

/** A room with four named players in the four seats. The host is the blue Hinter. */
async function seatedRoom(): Promise<Table> {
  const created = await createRoom();
  const host = { playerId: created.playerId, token: created.token };
  const who = {
    blueHinter: host,
    blueGuesser: newPlayer(),
    orangeHinter: newPlayer(),
    orangeGuesser: newPlayer(),
  };
  const seats: [keyof typeof who, Team, 'hinter' | 'guesser'][] = [
    ['blueHinter', 'blue', 'hinter'],
    ['blueGuesser', 'blue', 'guesser'],
    ['orangeHinter', 'orange', 'hinter'],
    ['orangeGuesser', 'orange', 'guesser'],
  ];
  const people = {} as Table['people'];
  for (const [key, team, role] of seats) {
    const client = await join(created.code, who[key]);
    people[key] = client;
    client.send({ t: 'hello', name: key });
    client.send({ t: 'seat', team, role });
    await client.view(
      (room) => room.seats.some((s) => s.playerId === who[key].playerId),
      `${key} seated`,
    );
  }
  return { code: created.code, host, people, who };
}

async function startGame(table: Table): Promise<RoomView> {
  table.people.blueHinter.send({ t: 'start' });
  for (const client of Object.values(table.people)) {
    await client.view((room) => room.game !== undefined, 'the game');
  }
  return table.people.blueHinter.latest()!;
}

/** Reads and rewrites the stored room, to put a clock in the past. */
async function editStored(code: string, edit: (stored: Stored) => void): Promise<Stored> {
  return runInDurableObject(stubOf(code), async (_room, state) => {
    const stored = (await state.storage.get<Stored>('room'))!;
    edit(stored);
    await state.storage.put('room', stored);
    return stored;
  });
}

const storedRoom = (code: string) =>
  runInDurableObject(stubOf(code), async (_room, state) => ({
    stored: await state.storage.get<Stored>('room'),
    alarm: await state.storage.getAlarm(),
  }));

describe('the Worker routes', () => {
  it('answers /health with or without an Origin, but no Origin except the site’s', async () => {
    expect((await call('/health')).status).toBe(200);
    expect((await call('/health', { headers: { Origin: ORIGIN } })).status).toBe(200);
    // The dev addresses are allowed by `npm run dev` alone, never by what goes live (D-47).
    const foreign = ['https://evil.test', 'http://localhost:5230', 'http://127.0.0.1:5233'];
    for (const origin of foreign) {
      expect((await call('/health', { headers: { Origin: origin } })).status, origin).toBe(403);
    }
  });

  it('needs an allowed Origin to create a room or open a socket (HN-NET-3)', async () => {
    expect((await postRoom(nextIp(), null)).status).toBe(403);
    expect((await postRoom(nextIp(), 'https://evil.test')).status).toBe(403);
    const { code } = await createRoom();
    expect((await socketRequest(code, query(newPlayer()), null)).status).toBe(403);
    expect((await socketRequest(code, query(newPlayer()), 'https://evil.test')).status).toBe(403);
  });

  it('answers preflight, wrong methods, bad paths and bad codes', async () => {
    const pre = await call('/rooms', { method: 'OPTIONS', headers: { Origin: ORIGIN } });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect((await call('/rooms', { headers: { Origin: ORIGIN } })).status).toBe(405);
    expect((await call('/nowhere', { headers: { Origin: ORIGIN } })).status).toBe(404);
    const plain = await call('/rooms/BCDFG/ws', { headers: { Origin: ORIGIN } });
    expect(plain.status).toBe(426);
    await expectRefused('abcde', query(newPlayer()), CLOSE_UNKNOWN_ROOM, 'unknown-room');
    await expectRefused('BCDFG', query(newPlayer()), CLOSE_UNKNOWN_ROOM, 'unknown-room');
  });

  it('refuses a bad body', async () => {
    for (const body of ['{"name":""}', '{"name":"Ann","uiLang":"en","practice":true}']) {
      const res = await call('/rooms', {
        method: 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body,
      });
      expect(res.status, body).toBe(400);
    }
  });
});

describe('room creation', () => {
  it('claims a free code and sets the expiry alarm at once (HN-ROOM-1, HN-ROOM-8)', async () => {
    const created = await createRoom();
    expect(created.code).toMatch(ROOM_CODE_PATTERN);
    const { stored, alarm } = await storedRoom(created.code);
    expect(stored!.room.hostPlayerId).toBe(created.playerId);
    expect(stored!.tokenHashes[created.playerId]).not.toBe(created.token);
    expect(alarm).toBe(stored!.room.lastActivity + ROOM_TTL_MS);
    expect(stored!.room.settings.lang).toBe('en');
  });

  it('starts the words in the host’s language when it has a list (HN-I18N-2)', async () => {
    const created = await createRoom('ru');
    expect((await storedRoom(created.code)).stored!.room.settings.lang).toBe('ru');
  });

  it(`allows ${ROOM_LIMIT} rooms an hour per IP (HN-NET-4)`, async () => {
    const ip = nextIp();
    for (let i = 0; i < ROOM_LIMIT; i++) expect((await postRoom(ip)).status).toBe(201);
    const refused = await postRoom(ip);
    expect(refused.status).toBe(429);
    expect(Number(refused.headers.get('Retry-After'))).toBeGreaterThan(3500);
    expect((await postRoom(nextIp())).status).toBe(201);
  });
});

describe('the limits on opening a room by its code (D-47, HN-NET-4)', () => {
  // The clock stands still, so the minute turns over only when a test says so.
  beforeEach(() => void vi.useFakeTimers({ toFake: ['Date'] }));
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  const nextMinute = () => vi.setSystemTime(Date.now() + 60_000);

  it(`takes ${OPENINGS_PER_MINUTE} a minute from an address, and asks no room after that`, async () => {
    const { code } = await createRoom();
    const ip = nextIp();
    // The room refuses all but the first few Board screens. Those count too, but not as wrong codes.
    for (let i = 0; i < OPENINGS_PER_MINUTE; i++) await open(code, 'view=board', ip);

    const asked = vi.spyOn(RoomDO.prototype, 'fetch');
    const blocked = await socketRequest(code, query(newPlayer()), ORIGIN, ip);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('60');
    expect(await blocked.json()).toEqual({ error: 'rate-limited' });
    expect(asked).not.toHaveBeenCalled();

    await (await join(code, newPlayer())).view();
    expect(asked).toHaveBeenCalledTimes(1);
    nextMinute();
    await (await open(code, query(newPlayer()), ip)).view();
    expect(asked).toHaveBeenCalledTimes(2);
  });

  it(`takes ${WRONG_CODES_PER_MINUTE} wrong codes a minute from a home network, then no right one`, async () => {
    const { code } = await createRoom();
    /** A device may give itself any address of its network. */
    const home = (device: number) => `2001:db8:0:7::${device}`;
    const unknown = [CLOSE_UNKNOWN_ROOM, 'unknown-room'] as const;
    for (let i = 0; i < WRONG_CODES_PER_MINUTE; i++) {
      // A badly formed code is no guess: it asks no room and is not counted.
      await expectRefused('abcde', 'view=board', ...unknown, home(i));
      await expectRefused('BCDFG', 'view=board', ...unknown, home(i));
    }
    expect((await socketRequest(code, 'view=board', ORIGIN, home(99))).status).toBe(429);

    await (await open(code, 'view=board', '2001:db8:0:8::1')).view();
    nextMinute();
    await (await open(code, 'view=board', home(99))).view();
  });

  it('counts for all running copies of the Worker together, and stores nothing', async () => {
    const { code } = await createRoom();
    const ip = nextIp();
    /** Cloudflare spreads the calls over many copies of the Worker, each with its own memory. */
    const askCopy = async (copy: number, room: string): Promise<Response> => {
      const path = `./index.ts?copy=${copy}`;
      const { default: worker } = (await import(
        /* @vite-ignore */ path
      )) as typeof import('./index.ts');
      const request = new Request<unknown, IncomingRequestCfProperties>(
        `${BASE}/rooms/${room}/ws?view=board`,
        { headers: { Upgrade: 'websocket', 'CF-Connecting-IP': ip, Origin: ORIGIN } },
      );
      return worker.fetch(request, env);
    };
    for (let copy = 0; copy < WRONG_CODES_PER_MINUTE; copy++) {
      const answer = await askCopy(copy, 'BCDFG');
      expect(await new Client(answer.webSocket!).closed()).toBe(CLOSE_UNKNOWN_ROOM);
    }
    expect((await askCopy(WRONG_CODES_PER_MINUTE, code)).status).toBe(429);

    const limiter = env.LIMITER.get(env.LIMITER.idFromName(await hmacHex(env.IP_SALT, ip)));
    expect(await limiter.takeOpening()).toBe(false);
    await runInDurableObject(limiter, async (_limiter, { storage }) => {
      expect((await storage.list()).size).toBe(0);
      expect(await storage.getAlarm()).toBeNull();
    });
  });
});

describe('a game over real sockets', () => {
  it('seats four players, starts, and ends on the trap without leaking the map', async () => {
    const table = await seatedRoom();
    const board = await open(table.code, 'view=board');
    const view = await startGame(table);
    const map = view.game!.map;
    expect(map.every((kind) => kind !== null)).toBe(true);

    const guesser = await table.people.blueGuesser.view((room) => room.game !== undefined);
    expect(guesser.game!.map.every((kind) => kind === null)).toBe(true);

    // The starting team's Hinter gives a hint and their Guesser picks the trap. The hint is no
    // word at all: a real one is refused whenever the board happens to deal it as a card.
    const turn = view.game!.turn;
    const hinter = turn === 'blue' ? table.people.blueHinter : table.people.orangeHinter;
    const picker = turn === 'blue' ? table.people.blueGuesser : table.people.orangeGuesser;
    hinter.send({ t: 'hint', word: 'xyzzy', count: 1 });
    await picker.view((room) => room.game?.phase === 'guess', 'the guess phase');
    picker.send({ t: 'reveal', card: map.indexOf('trap') });

    const other: Team = turn === 'blue' ? 'orange' : 'blue';
    for (const client of [...Object.values(table.people), board]) {
      const end = await client.view((room) => room.game?.phase === 'over', 'game over');
      expect(end.game!.winner).toBe(other);
      expect(end.game!.endReason).toBe('trap');
      expect(end.game!.map).toEqual(map);
    }
    for (const client of [table.people.blueGuesser, table.people.orangeGuesser, board]) {
      expectNoLeak(client);
    }
  });

  it('refuses a socket for a room that does not exist, or with a malformed token', async () => {
    await expectRefused('BCDFG', query(newPlayer()), CLOSE_UNKNOWN_ROOM, 'unknown-room');
    await expectRefused('BCDFG', 'view=board', CLOSE_UNKNOWN_ROOM, 'unknown-room');
    const { code } = await createRoom();
    const bad = `playerId=${crypto.randomUUID()}&token=short`;
    await expectRefused(code, bad, CLOSE_REFUSED, 'bad-token');
  });

  it('refuses a stale token, replaces an older socket and rejoins a seat mid-game (HN-ROOM-5)', async () => {
    const table = await seatedRoom();
    await startGame(table);
    const { orangeGuesser } = table.who;

    const forged = query({ ...orangeGuesser, token: randomToken() });
    await expectRefused(table.code, forged, CLOSE_REFUSED, 'bad-token');

    // A dropped network: the server sees the socket go, then the player comes back.
    table.people.orangeGuesser.close();
    const seatOf = (room: RoomView) =>
      room.seats.find((s) => s.playerId === orangeGuesser.playerId);
    await table.people.blueHinter.view((room) => seatOf(room)?.connected === false, 'offline');

    const back = await join(table.code, orangeGuesser);
    const room = await back.view((r) => seatOf(r)?.connected === true, 'back online');
    expect(seatOf(room)).toMatchObject({ team: 'orange', role: 'guesser' });
    expect(room.game).toBeDefined();

    // A second connection by the same player closes the first with 4000.
    const again = await join(table.code, orangeGuesser);
    expect(await back.closed()).toBe(CLOSE_REPLACED);
    await again.view((r) => seatOf(r)?.connected === true, 'still online');
    expectNoLeak(back);
    expectNoLeak(again);
  });

  it('answers a clean close, so the client sees its own code and not a drop', async () => {
    const created = await createRoom();
    const host = await join(created.code, created);
    await host.view();
    host.close();
    expect(await host.closed()).toBe(1000);
  });

  it('lets the host kick a player with no seat (HN-ROOM-7)', async () => {
    const table = await seatedRoom();
    const guest = newPlayer();
    const guestSocket = await join(table.code, guest);
    guestSocket.send({ t: 'hello', name: 'Guest' });
    await table.people.blueHinter.view((room) =>
      room.players.some((p) => p.playerId === guest.playerId),
    );

    table.people.blueGuesser.send({ t: 'kick', playerId: guest.playerId });
    await table.people.blueGuesser.error('not-host');
    table.people.blueHinter.send({ t: 'kick', playerId: guest.playerId });
    expect(await guestSocket.closed()).toBe(CLOSE_KICKED);
    await table.people.blueHinter.view(
      (room) => !room.players.some((p) => p.playerId === guest.playerId),
      'guest gone',
    );
    const { stored } = await storedRoom(table.code);
    expect(stored!.tokenHashes[guest.playerId]).toBeUndefined();
  });

  it('starts a game in a room that was saved before themes existed', async () => {
    const table = await seatedRoom();
    await editStored(table.code, ({ room }) => {
      const older: Partial<typeof room.settings> = room.settings;
      delete older.themes;
      delete older.difficulty;
    });
    const view = await startGame(table);
    expect(view.game!.words).toHaveLength(20);
    expect(view.settings).toMatchObject({ themes: [], difficulty: 'normal' });
  });

  it(`takes up to ${MAX_BOARD_SCREENS} Board screens, which may not send moves`, async () => {
    const { code } = await createRoom();
    const boards: Client[] = [];
    for (let i = 0; i < MAX_BOARD_SCREENS; i++) boards.push(await open(code, 'view=board'));
    await expectRefused(code, 'view=board', CLOSE_REFUSED, 'room-full');
    boards[0]!.send({ t: 'start' });
    await boards[0]!.error('view-only');
    await boards[0]!.view((room) => room.boardScreens === MAX_BOARD_SCREENS);
  });

  it('refuses bad messages and drops a flood with one warning (HN-NET-4)', async () => {
    const created = await createRoom();
    const host = await join(created.code, created);
    host.send('not json');
    await host.error('bad-message');
    for (let i = 0; i < 25; i++) host.send({ t: 'leaveSeat' });
    await host.error('rate');
    expect(host.messages.filter((m) => m.t === 'error' && m.code === 'rate')).toHaveLength(1);
  });
});

describe('the alarm (design §6)', () => {
  it('passes the turn when the hint timer runs out (HN-PLAY-8)', async () => {
    const table = await seatedRoom();
    table.people.blueHinter.send({ t: 'settings', settings: { hintSec: 60 } });
    await table.people.blueHinter.view((room) => room.settings.hintSec === 60);
    const view = await startGame(table);
    const first = view.game!.turn;

    const { stored, alarm } = await storedRoom(table.code);
    expect(alarm).toBe(stored!.room.game!.timerEndsAt);

    await editStored(table.code, (s) => {
      s.room.game!.timerEndsAt = Date.now() - 1;
    });
    expect(await runDurableObjectAlarm(stubOf(table.code))).toBe(true);
    const passed = await table.people.orangeGuesser.view(
      (room) => room.game?.turn !== first,
      'the turn to pass',
    );
    expect(passed.game!.phase).toBe('hint');

    const after = await storedRoom(table.code);
    expect(after.alarm).toBe(after.stored!.room.game!.timerEndsAt);
    // A timeout is not activity (HN-ROOM-8).
    expect(after.stored!.room.lastActivity).toBe(stored!.room.lastActivity);
  });

  it('hands the host role to the earliest online joiner after 30 s (HN-ROOM-7)', async () => {
    const table = await seatedRoom();
    table.people.blueHinter.close();
    await table.people.blueGuesser.view(
      (room) => room.seats.find((s) => s.playerId === table.host.playerId)?.connected === false,
      'host offline',
    );
    const { stored, alarm } = await storedRoom(table.code);
    expect(stored!.hostLeftAt).toBeDefined();
    expect(alarm).toBe(stored!.hostLeftAt! + HOST_GRACE_MS);

    await editStored(table.code, (s) => {
      s.hostLeftAt = Date.now() - HOST_GRACE_MS - 1;
    });
    await runDurableObjectAlarm(stubOf(table.code));
    const room = await table.people.orangeHinter.view(
      (r) => r.hostPlayerId !== table.host.playerId,
      'a new host',
    );
    expect(room.hostPlayerId).toBe(table.who.blueGuesser.playerId);
    const after = await storedRoom(table.code);
    expect(after.stored!.hostLeftAt).toBeUndefined();
    // The old host has a seat, so the next clock is their 60 s away from it (HN-ROOM-6).
    expect(after.alarm).toBe(after.stored!.leftAt![table.host.playerId]! + AWAY_MS);
  });

  it('expires an idle room: closes its sockets with 4001 and frees the code (HN-ROOM-8)', async () => {
    const created = await createRoom();
    const host = await join(created.code, created);
    const board = await open(created.code, 'view=board');
    await host.view();

    await editStored(created.code, (s) => {
      s.room.lastActivity = Date.now() - ROOM_TTL_MS - 1;
    });
    await runDurableObjectAlarm(stubOf(created.code));
    expect(await host.closed()).toBe(CLOSE_EXPIRED);
    expect(await board.closed()).toBe(CLOSE_EXPIRED);

    const { stored, alarm } = await storedRoom(created.code);
    expect(stored).toBeUndefined();
    expect(alarm).toBeNull();
    await expectRefused(created.code, query(created), CLOSE_UNKNOWN_ROOM, 'unknown-room');
    const claim = { code: created.code, playerId: crypto.randomUUID(), name: 'Bo', tokenHash: 'x' };
    expect(await stubOf(created.code).claim(claim)).toBe(true);
  });
});

/** A game that has started, with people in these seats and bots in the others. */
async function botGame(...people: [Team, Role][]): Promise<{ code: string; clients: Client[] }> {
  const created = await createRoom();
  const { code } = created;
  const clients: Client[] = [];
  for (const [team, role] of people) {
    const who = clients.length === 0 ? created : newPlayer();
    const client = await join(code, who);
    client.send({ t: 'hello', name: `${team} ${role}` });
    client.send({ t: 'seat', team, role });
    await client.view((room) => room.seats.some((s) => s.playerId === who.playerId), 'a seat');
    clients.push(client);
  }
  const host = clients[0]!;
  for (const team of ['blue', 'orange'] as const) {
    for (const role of ['hinter', 'guesser'] as const) {
      if (!people.some(([t, r]) => t === team && r === role))
        host.send({ t: 'addBot', team, role });
    }
  }
  host.send({ t: 'start' });
  for (const client of clients) await client.view((room) => room.game !== undefined, 'the game');
  return { code, clients };
}

/** Lets the bot whose turn it is move now, by the alarm, instead of after its wait. */
async function moveBot(code: string): Promise<void> {
  await editStored(code, (stored) => {
    if (stored.botMoveAt !== undefined) stored.botMoveAt = Date.now() - 1;
  });
  await runDurableObjectAlarm(stubOf(code));
}

/** Plays on until `stop` says so. Bots move by the alarm, and `person` makes the people's moves. */
async function playUntil(
  code: string,
  stop: (stored: Stored) => boolean,
  person: (game: Game) => Promise<unknown>,
): Promise<Stored> {
  for (let moves = 0; moves < 200; moves++) {
    const stored = (await storedRoom(code)).stored!;
    if (stop(stored)) return stored;
    await (stored.botMoveAt === undefined ? person(stored.room.game!) : moveBot(code));
  }
  throw new Error('the game does not get there');
}

const isOver = ({ room }: Stored): boolean => room.game!.phase === 'over';
const nobody = (): Promise<never> => Promise.reject(new Error('a person must move'));

describe('bots (BOTS §5)', () => {
  /** Opens one of the team's own hidden cards, which the test reads from the map. */
  const openOwn = (client: Client) => async (game: Game) => {
    const card = game.map.findIndex((kind, i) => kind === game.turn && game.revealed[i] === null);
    client.send({ t: 'reveal', card });
    await client.view((room) => room.game!.revealed[card] !== null, 'the card');
  };

  it('play a whole game with one person, who never sees a secret', async () => {
    const { code, clients } = await botGame(['blue', 'guesser']);
    const [host] = clients as [Client];
    const board = await open(code, 'view=board');
    const { room } = await playUntil(code, isOver, openOwn(host));

    for (const client of [host, board]) {
      const over = await client.view((r) => r.game?.phase === 'over', 'the end');
      // The end shows what each hint meant (HN-BOT-8), and here every hint is a bot's.
      expect(over.game!.log).toEqual(room.game!.log);
      expect(over.game!.log.every((entry) => entry.intended?.length === entry.count)).toBe(true);
      expectNoLeak(client);
    }
    expect(room.game!.log.length).toBeGreaterThan(0);
    const { stored, alarm } = await storedRoom(code);
    expect(stored).not.toHaveProperty('botMoveAt');
    expect(alarm).toBe(stored!.room.lastActivity + ROOM_TTL_MS);
  });

  it('fill a practice room, whose game waits for its one player (HN-ROOM-4)', async () => {
    // A French interface: its words have no bots, so the room has English ones.
    const created = await createRoom('fr', { role: 'guesser', level: 'easy' });
    const { code } = created;
    const { stored, alarm } = await storedRoom(code);
    const { room } = stored!;
    expect(room.settings).toMatchObject({ lang: 'en', botLevel: 'easy' });
    expect(room.seats.map((seat) => `${seat.team} ${seat.role} ${seat.name}`)).toEqual([
      'blue guesser Ann',
      'blue hinter Bot · Easy',
      'orange hinter Bot · Easy',
      'orange guesser Bot · Easy',
    ]);
    expect(room.game!.phase).toBe('hint');
    expect(stored).not.toHaveProperty('botMoveAt');
    expect(alarm).toBe(room.lastActivity + ROOM_TTL_MS);

    // Both Hinters are bots, so one of them moves first, once the player is there.
    const player = await join(code, created);
    await player.view((r) => r.game?.phase === 'hint', 'the game');
    expect((await storedRoom(code)).stored!.botMoveAt).toBeGreaterThan(Date.now());
    await moveBot(code);
    await player.view((r) => r.game!.phase === 'guess', 'the hint');
    expectNoLeak(player);
  });

  it('play with Russian words in a practice room of a Russian interface (T-7.3)', async () => {
    const created = await createRoom('ru', { role: 'guesser', level: 'normal' });
    const { code } = created;
    const { room } = (await storedRoom(code)).stored!;
    expect(room.settings).toMatchObject({ lang: 'ru', botLevel: 'normal' });
    expect(room.game!.words.every((word) => WORD_LISTS.ru.words.includes(word))).toBe(true);

    // The bot Hinter reads the Russian word data and gives a hint in Russian letters.
    const player = await join(code, created);
    await player.view((r) => r.game?.phase === 'hint', 'the game');
    await moveBot(code);
    const state = await player.view((r) => r.game!.phase === 'guess', 'the hint');
    const hint = state.game!.log.at(-1)!;
    expect(hint.word).toMatch(/^[а-яё-]+$/u);
    expect(state.game!.words).not.toContain(hint.word);
    expectNoLeak(player);
  });

  it('play a whole game against two people, and with a person who gives hints', async () => {
    const { code, clients } = await botGame(['blue', 'hinter'], ['orange', 'guesser']);
    const [hinter, guesser] = clients as [Client, Client];
    const { room } = await playUntil(code, isOver, async (game) => {
      if (game.phase === 'guess') return openOwn(guesser)(game);
      hinter.send({ t: 'hint', word: 'zzyzx', count: 2, force: true });
      return hinter.view((r) => r.game!.log.length > game.log.length, 'the hint');
    });
    for (const client of clients) {
      const over = await client.view((r) => r.game?.phase === 'over', 'the end');
      // A person's hint does not say which cards it meant.
      for (const entry of over.game!.log) {
        expect('intended' in entry).toBe(entry.team === 'orange');
      }
      expect(over.game!.log).toEqual(room.game!.log);
    }
    expectNoLeak(guesser);
    expectNoBotSecrets(hinter);
  });

  it('take their time: 2–4 s for a hint, 3–4 s for its first card, then 1–2 s (HN-BOT-5)', async () => {
    const { code } = await botGame(['blue', 'hinter']);
    const waits = { hint: [2000, 4000], first: [3000, 4000], next: [1000, 2000] } as const;
    const seen = new Set<keyof typeof waits>();
    const check = async (before: number): Promise<void> => {
      const { stored, alarm } = await storedRoom(code);
      const { game } = stored!.room;
      if (stored!.botMoveAt === undefined) return;
      expect(alarm).toBe(stored!.botMoveAt);
      const opened = game!.log.at(-1)?.reveals.length;
      const step = game!.phase === 'hint' ? 'hint' : opened ? 'next' : 'first';
      seen.add(step);
      expect(stored!.botMoveAt).toBeGreaterThanOrEqual(before + waits[step][0]);
      expect(stored!.botMoveAt).toBeLessThanOrEqual(Date.now() + waits[step][1]);
    };
    // Orange is all bots. Its turn has all three kinds of wait, unless the first card ends it.
    for (let tries = 0; tries < 20 && seen.size < 3; tries++) {
      await editStored(code, ({ room }) => {
        room.game = { ...room.game!, turn: 'orange', phase: 'hint' };
      });
      const joined = Date.now();
      // Someone new comes in: a stopped clock starts.
      await editStored(code, (stored) => delete stored.botMoveAt);
      await join(code, newPlayer());
      await check(joined);
      for (let moves = 0; moves < 3; moves++) {
        const before = Date.now();
        await moveBot(code);
        const { stored } = await storedRoom(code);
        if (stored!.room.game!.turn !== 'orange' || isOver(stored!)) break;
        await check(before);
      }
    }
    expect(seen).toEqual(new Set(['hint', 'first', 'next']));
  });

  it('write two rows a move: the room and its alarm (HN-NET-6)', async () => {
    const { code } = await botGame(['blue', 'guesser']);
    const writes = await runInDurableObject(stubOf(code), (_, { storage }) => ({
      put: vi.spyOn(storage, 'put'),
      setAlarm: vi.spyOn(storage, 'setAlarm'),
    }));
    // A bot gives its hint. Setting its clock back is this test's own write, so it goes first.
    await editStored(code, (stored) => (stored.botMoveAt = Date.now() - 1));
    writes.put.mockClear();
    writes.setAlarm.mockClear();
    await runDurableObjectAlarm(stubOf(code));
    expect((await storedRoom(code)).stored!.room.game!.log).toHaveLength(1);
    expect(writes.put).toHaveBeenCalledTimes(1);
    expect(writes.setAlarm).toHaveBeenCalledTimes(1);
  });

  it('warn the Hinter alone that their bot does not know a word (HN-BOT-7)', async () => {
    const { code, clients } = await botGame(['blue', 'hinter']);
    const [hinter] = clients as [Client];
    const guest = await join(code, newPlayer());
    const board = await open(code, 'view=board');
    const mine = ({ room }: Stored) => room.game!.turn === 'blue' && room.game!.phase === 'hint';
    const before = await playUntil(code, mine, nobody);

    const hint = { t: 'hint', word: 'zzyzx', count: 1 } as const;
    hinter.send(hint);
    const warning = await hinter.until(
      () => hinter.messages.find((m) => m.t === 'hintWarning'),
      'the warning',
    );
    expect(warning).toEqual({ t: 'hintWarning', word: 'zzyzx' });
    // Nothing was given, so nothing was saved.
    expect((await storedRoom(code)).stored).toEqual(before);

    hinter.send({ ...hint, force: true });
    for (const client of [hinter, guest, board]) {
      await client.view((room) => room.game!.hint?.word === 'zzyzx', 'the hint');
    }
    expect((await storedRoom(code)).stored!.botMoveAt).toBeDefined();
    for (const client of [guest, board]) {
      expect(client.messages.some((m) => m.t === 'hintWarning')).toBe(false);
      expectNoLeak(client);
    }
  });

  it('wait while every player is away, though a Board screen is open', async () => {
    const created = await createRoom();
    const { code } = created;
    let host = await join(code, created);
    const board = await open(code, 'view=board');
    host.send({ t: 'seat', team: 'blue', role: 'guesser' });
    for (const [team, role] of [
      ['blue', 'hinter'],
      ['orange', 'hinter'],
      ['orange', 'guesser'],
    ] as const) {
      host.send({ t: 'addBot', team, role });
    }
    host.send({ t: 'start' });
    // Either team's Hinter is a bot, so the game begins with one.
    await board.view((room) => room.game !== undefined, 'the game');
    expect((await storedRoom(code)).stored!.botMoveAt).toBeDefined();

    host.close();
    await board.view((room) => room.players.every((p) => !p.connected), 'the host to leave');
    const away = await storedRoom(code);
    expect(away.stored).not.toHaveProperty('botMoveAt');
    expect(away.alarm).toBe(away.stored!.hostLeftAt! + HOST_GRACE_MS);
    await runDurableObjectAlarm(stubOf(code));
    expect((await storedRoom(code)).stored!.room.game!.log).toEqual([]);

    host = await join(code, created);
    await host.view();
    const back = await storedRoom(code);
    expect(back.stored!.botMoveAt).toBeGreaterThan(Date.now());
    expect(back.alarm).toBe(back.stored!.botMoveAt);
  });

  it('try again after a while when their word data cannot be read', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { code } = await botGame(['blue', 'guesser']);
    // No such data: a room in this language cannot have bots.
    await editStored(code, ({ room }) => (room.settings.lang = 'de'));
    const now = Date.now();
    await moveBot(code);
    const { stored, alarm } = await storedRoom(code);
    expect(String(log.mock.calls[0]?.[0])).toContain('Bot data (de)');
    log.mockRestore();
    expect(stored!.room.game!.log).toEqual([]);
    expect(stored!.botMoveAt).toBeGreaterThanOrEqual(now + BOT_RETRY_MS);
    expect(alarm).toBe(stored!.botMoveAt);

    await editStored(code, ({ room }) => (room.settings.lang = 'en'));
    await moveBot(code);
    expect((await storedRoom(code)).stored!.room.game!.log).toHaveLength(1);
  });

  it('go on after the object was evicted in the middle of their turn (HN-NET-5)', async () => {
    const { code, clients } = await botGame(['blue', 'guesser']);
    const { botMoveAt } = (await storedRoom(code)).stored!;
    await evictDurableObject(stubOf(code));
    const woken = await storedRoom(code);
    expect(woken.stored!.botMoveAt).toBe(botMoveAt);
    expect(woken.alarm).toBe(botMoveAt);
    await moveBot(code);
    await clients[0]!.view((room) => room.game!.phase === 'guess', 'the hint');
  });
});

describe('a seat left for 60 s (HN-ROOM-6)', () => {
  it('goes to a bot when the host says so, and back to its player when they return', async () => {
    const table = await seatedRoom();
    const { code, people, who } = table;
    const first = await startGame(table);
    // The Guesser of the team that starts leaves. The host is the blue Hinter.
    const blue = first.game!.turn === 'blue';
    const key = blue ? 'blueGuesser' : 'orangeGuesser';
    const hinter = blue ? people.blueHinter : people.orangeHinter;
    const host = people.blueHinter;
    const gone = who[key].playerId;
    const seatOf = (room: RoomView) => room.seats.find((s) => s.playerId === gone)!;
    const takeover = { t: 'botTakeover', seatId: seatOf(first).id } as const;
    const here = Object.values(people).filter((client) => client !== people[key]);

    people[key].close();
    await host.view((room) => !seatOf(room).connected, 'the Guesser offline');
    const left = await storedRoom(code);
    expect(left.stored!.leftAt).toEqual({ [gone]: expect.any(Number) });
    expect(left.alarm).toBe(left.stored!.leftAt![gone]! + AWAY_MS);
    host.send(takeover);
    await host.error('not-away');

    // The alarm marks the seat, and everyone hears of it without anyone's move.
    await editStored(code, (s) => (s.leftAt![gone] = Date.now() - AWAY_MS - 1));
    await runDurableObjectAlarm(stubOf(code));
    for (const client of here) await client.view((room) => seatOf(room).away === true, 'away');
    const away = await storedRoom(code);
    expect(away.stored).not.toHaveProperty('leftAt');
    expect(away.alarm).toBe(away.stored!.room.lastActivity + ROOM_TTL_MS);
    hinter.send(takeover);
    if (hinter !== host) await hinter.error('not-host');
    host.send(takeover);
    const taken = await host.view((room) => seatOf(room).byBot === true, 'the bot in the seat');
    expect(seatOf(taken)).toMatchObject({ kind: 'human', name: key, connected: false });

    // The bot is asked whether it knows the hint (HN-BOT-7), and guesses when its wait is over.
    const hint = { t: 'hint', word: 'zzyzx', count: 1 } as const;
    hinter.send(hint);
    await hinter.until(() => hinter.messages.find((m) => m.t === 'hintWarning'), 'the warning');
    hinter.send({ ...hint, force: true });
    await host.view((room) => room.game!.hint?.word === 'zzyzx', 'the hint');
    expect((await storedRoom(code)).stored!.botMoveAt).toBeGreaterThan(Date.now());
    await moveBot(code);
    const moved = (await storedRoom(code)).stored!.room.game!;
    expect(moved.revealed.filter((kind) => kind !== null)).toHaveLength(1);

    // The player returns in the middle of it all: the seat is theirs, and no bot waits to play it.
    const back = await join(code, who[key]);
    const mine = await back.view((room) => room.game !== undefined, 'the game');
    expect(seatOf(mine)).toMatchObject({ connected: true });
    expect(seatOf(mine)).not.toHaveProperty('away');
    expect(seatOf(mine)).not.toHaveProperty('byBot');
    const after = (await storedRoom(code)).stored!;
    expect(after).not.toHaveProperty('botMoveAt');
    expect(after).not.toHaveProperty('leftAt');
    for (const client of [back, people.blueGuesser, people.orangeGuesser]) {
      expectNoLeak(client);
      expect(JSON.stringify(client.messages)).not.toContain('leftAt');
    }
  });
});

describe('hibernation', () => {
  it('keeps the room and its sockets when the object is evicted', async () => {
    const table = await seatedRoom();
    await startGame(table);
    const marked = new WeakSet<RoomDO>();
    await runInDurableObject(stubOf(table.code), (instance) => void marked.add(instance));
    await evictDurableObject(stubOf(table.code));
    // A new instance: memory went, storage and sockets stayed.
    const fresh = await runInDurableObject(stubOf(table.code), (i) => !marked.has(i));
    expect(fresh).toBe(true);

    table.people.orangeGuesser.send({ t: 'hello', name: 'Renamed' });
    const room = await table.people.blueHinter.view(
      (r) => r.players.some((p) => p.name === 'Renamed'),
      'the rename after waking',
    );
    expect(room.game).toBeDefined();
    expect(room.players.every((p) => p.connected)).toBe(true);
    expectNoLeak(table.people.orangeGuesser);
    expectNoLeak(table.people.blueGuesser);
  });
});
