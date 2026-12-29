// SPDX-License-Identifier: AGPL-3.0-only
//
// Players and Board screens on a running Worker, for the scripts in this folder that play whole
// games against it.

import { randomBytes, randomUUID } from 'node:crypto';

export const API = process.env.API ?? 'http://127.0.0.1:5231';
const ORIGIN = 'http://localhost:5230';
const WAIT_MS = 5000;

export const fail = (why) => {
  throw new Error(why);
};

export const step = (text) => console.log(`- ${text}`);

export class Client {
  constructor(name, url) {
    this.name = name;
    this.messages = [];
    /** When each of `messages` came, in ms. */
    this.times = [];
    this.waiters = new Set();
    this.ws = new WebSocket(url, { headers: { Origin: ORIGIN } });
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', () => reject(new Error(`${name}: socket refused`)), {
        once: true,
      });
    });
    this.ws.addEventListener('message', (event) => {
      this.times.push(performance.now());
      this.messages.push(JSON.parse(String(event.data)));
      for (const waiter of [...this.waiters]) waiter();
    });
  }

  until(check, what, ms = WAIT_MS) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiters.delete(attempt);
        reject(new Error(`${this.name}: timed out waiting for ${what}`));
      }, ms);
      const attempt = () => {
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

  latest() {
    return this.messages.findLast((m) => m.t === 'state')?.room;
  }

  view(test, what, ms) {
    return this.until(
      () => {
        const room = this.latest();
        return room && test(room) ? room : undefined;
      },
      what,
      ms,
    );
  }

  send(message) {
    this.ws.send(JSON.stringify(message));
  }
}

/** Fails if no Worker answers at `API`. */
export async function checkServer() {
  const health = await fetch(`${API}/health`).catch(() => null);
  if (!health?.ok) fail(`no server at ${API}: start it with "npm run dev -w worker"`);
}

/** A new English room: its `code`, and the `playerId` and `token` of its host. */
export async function createRoom(name) {
  const res = await fetch(`${API}/rooms`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, uiLang: 'en' }),
  });
  if (res.status !== 201) fail(`room creation answered ${res.status}: ${await res.text()}`);
  return res.json();
}

export const newPlayer = () => ({
  playerId: randomUUID(),
  token: randomBytes(32).toString('hex'),
});

async function open(name, code, query) {
  const client = new Client(name, `${API.replace(/^http/, 'ws')}/rooms/${code}/ws?${query}`);
  await client.ready;
  return client;
}

export const connect = (name, code, { playerId, token }) =>
  open(name, code, new URLSearchParams({ playerId, token }));

export const openBoard = (code) => open('board', code, 'view=board');

/**
 * Fails if `client` was ever sent a secret: the kind of a card that was not yet revealed
 * (HN-NET-2), which a Hinter may see; the cards a bot's hint meant, before the end (HN-BOT-8); or
 * the time of a bot's move. Returns the number of in-game views it was sent.
 */
export function checkNoLeak(client, { hinter = false } = {}) {
  let views = 0;
  for (const message of client.messages) {
    const sent = JSON.stringify(message);
    if (sent.includes('botMoveAt')) fail(`${client.name} saw when a bot moves`);
    const game = message.t === 'state' ? message.room.game : undefined;
    if (!game || game.phase === 'over') continue;
    views++;
    if (sent.includes('intended')) fail(`${client.name} saw which cards a hint meant`);
    if (hinter) continue;
    game.map.forEach((kind, i) => {
      if (game.revealed[i] === null && kind !== null) {
        fail(`${client.name} saw card ${i} (${kind}) before it was revealed`);
      }
    });
  }
  return views;
}
