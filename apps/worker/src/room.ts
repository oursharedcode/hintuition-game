// SPDX-License-Identifier: AGPL-3.0-only
//
// One instance per room (D-5): storage, hibernating sockets and one view per socket. What a
// message does is in `handle.ts`.

import { DurableObject } from 'cloudflare:workers';
import {
  botPlays,
  clientMessage,
  CLOSE_EXPIRED,
  CLOSE_KICKED,
  CLOSE_REPLACED,
  MAX_BOARD_SCREENS,
  MAX_MESSAGE_CHARS,
  playerIdSchema,
  tokenSchema,
  viewFor,
} from '@hintuition/shared';
import type {
  BotData,
  ClientMessage,
  Practice,
  Rng,
  ServerMessage,
  Viewer,
} from '@hintuition/shared';
import { readBotData } from './bots.ts';
import {
  admit,
  botDue,
  handle,
  newRoom,
  nextAlarm,
  onAlarm,
  startPractice,
  watchBots,
  watchHost,
  watchSeats,
  withAllSettings,
  withPresence,
  withRoom,
  type Stored,
} from './handle.ts';
import { sha256Hex } from './hash.ts';
import { countMessage, type Meter } from './meter.ts';
import { refused, unknownRoom } from './refuse.ts';
import { wordList } from './words/index.ts';

/** The socket tag of a Board screen. A player's tag is their id, which is a UUID. */
const BOARD_TAG = 'board';
const OPEN = 1;

export interface Claim {
  code: string;
  playerId: string;
  name: string;
  tokenHash: string;
  /** The room's first word language; English when left out. */
  wordLang?: string;
  /** Practice with bots (HN-ROOM-4), in a word language that has them. */
  practice?: Practice;
}

/**
 * The bots' word data by language, once a room here has read it. The rooms that run in the same
 * isolate share it, and it is read again after they have all been put to sleep.
 */
const botData = new Map<string, BotData>();

/** The board is secret, so it comes from the system's randomness, not from a guessable seed. */
const secureRng: Rng = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

const text = (message: ServerMessage): string => JSON.stringify(message);
const refusal = (code: string): string => text({ t: 'error', code, msg: code });

function parse(data: string | ArrayBuffer): ClientMessage | null {
  if (typeof data !== 'string' || data.length > MAX_MESSAGE_CHARS) return null;
  try {
    const parsed = clientMessage.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export class RoomDO extends DurableObject<Env> {
  /** Lost on hibernation, which only happens to a quiet room. */
  private meters = new WeakMap<WebSocket, Meter>();

  /** Takes this code for a new room. False if a room already has it. */
  async claim(claim: Claim): Promise<boolean> {
    const { code, playerId, name, tokenHash, wordLang, practice } = claim;
    if (await this.ctx.storage.get('room')) return false;
    const now = Date.now();
    const stored = newRoom(code, playerId, name, tokenHash, now, wordLang);
    if (practice) {
      const words = wordList(stored.room.settings.lang);
      const context = { now, rng: secureRng, words, bots: null };
      stored.room = startPractice(stored.room, practice, context);
    }
    // The expiry alarm is set now, so a room nobody joins still closes.
    await this.save(stored);
    return true;
  }

  private async load(): Promise<Stored | undefined> {
    const stored = await this.ctx.storage.get<Stored>('room');
    return stored && withAllSettings(stored);
  }

  /**
   * Saves the room and moves its one alarm (design §6). Both writes start together, so storage
   * commits them as one. The alarm is written only when its time changes.
   */
  private async save(stored: Stored): Promise<void> {
    const at = nextAlarm(stored);
    const current = await this.ctx.storage.getAlarm();
    await Promise.all([
      this.ctx.storage.put('room', stored),
      current === at ? undefined : this.ctx.storage.setAlarm(at),
    ]);
  }

  /**
   * A language's word data for the bots, or null when it cannot be read. While it is being read no
   * other event comes in, so a room read before this call is still the newest one after it.
   */
  private async bots(lang: string): Promise<BotData | null> {
    const known = botData.get(lang);
    if (known) return known;
    return this.ctx.blockConcurrencyWhile(async () => {
      try {
        const data = await readBotData(this.env.ASSETS, lang);
        botData.set(lang, data);
        return data;
      } catch (error) {
        console.error(error);
        return null;
      }
    });
  }

  /**
   * The clocks that must follow every change: the host hand-over's, those of the players who are
   * away, and the bots'. The bots' comes last: a player's return takes their seat from a bot.
   */
  private watch(before: Stored, after: Stored, online: ReadonlySet<string>, now: number): Stored {
    const seated = watchSeats(watchHost(after, online, now), online, now);
    return watchBots(before, seated, online, now, secureRng);
  }

  /** The turn timer, bot moves, the host hand-over, seats left for 60 s and room expiry. */
  override async alarm(): Promise<void> {
    const stored = await this.load();
    if (!stored) return;
    const now = Date.now();
    const online = this.online();
    const bots = botDue(stored, online, now) ? await this.bots(stored.room.settings.lang) : null;
    const fired = onAlarm(stored, online, now, bots);
    if (fired.t === 'expire') return this.expire();
    const next = this.watch(stored, fired.stored, online, now);
    // Nothing was due: no room write, only the next alarm (a fired alarm is gone).
    if (next === stored) return this.ctx.storage.setAlarm(nextAlarm(stored));
    await this.save(next);
    if (next.room !== stored.room) this.broadcast(next);
  }

  /**
   * Deletes the room, which frees its code (HN-ROOM-8), and then closes every socket. Storage
   * goes first, so a close event cannot find the room and save it again.
   */
  private async expire(): Promise<void> {
    const sockets = this.sockets();
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    for (const socket of sockets) socket.close(CLOSE_EXPIRED, 'expired');
  }

  /** The WebSocket upgrade. The Worker has already checked the Origin and the code. */
  override async fetch(request: Request): Promise<Response> {
    const params = new URL(request.url).searchParams;
    if (params.get('view') === 'board') return this.openBoard();

    const playerId = playerIdSchema.safeParse(params.get('playerId'));
    const token = tokenSchema.safeParse(params.get('token'));
    if (!playerId.success || !token.success) return refused('bad-token');
    // Hash first: between reading the room and saving it, only storage may be awaited.
    const tokenHash = await sha256Hex(token.data);

    const stored = await this.load();
    if (!stored) return unknownRoom();
    const online = this.online();
    const admitted = admit(stored, playerId.data, tokenHash, online);
    if (!admitted.ok) return refused(admitted.error);
    // The returning host stops the hand-over clock; anyone else may start it again. The first
    // player to return starts the bots' clock.
    const next = this.watch(stored, admitted.stored, online.add(playerId.data), Date.now());
    if (next !== stored) await this.save(next);

    // The newest connection wins: after a dropped network the old socket can still look open.
    for (const old of this.ctx.getWebSockets(playerId.data)) {
      old.close(CLOSE_REPLACED, 'replaced');
    }
    return this.open(playerId.data, next);
  }

  private async openBoard(): Promise<Response> {
    const stored = await this.load();
    if (!stored) return unknownRoom();
    if (this.boards().length >= MAX_BOARD_SCREENS) return refused('room-full');
    return this.open(BOARD_TAG, stored);
  }

  private open(tag: string, stored: Stored): Response {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [tag]);
    // Everyone hears of the arrival, and the new socket gets its first view.
    this.broadcast(stored);
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(socket: WebSocket, data: string | ArrayBuffer): Promise<void> {
    const counted = countMessage(this.meters.get(socket), Date.now());
    this.meters.set(socket, counted.meter);
    if (!counted.ok) {
      // Said once a second: a reply to every dropped message would double a flood.
      if (counted.first) socket.send(refusal('rate'));
      return;
    }

    const playerId = this.ctx.getTags(socket)[0]!;
    if (playerId === BOARD_TAG) return socket.send(refusal('view-only'));
    const message = parse(data);
    if (!message) return socket.send(refusal('bad-message'));

    const stored = await this.load();
    if (!stored) return socket.send(refusal('unknown-room'));
    const { seats, settings } = stored.room;
    // A bot is asked whether it knows the word of a person's hint (HN-BOT-7).
    const asksBot = message.t === 'hint' && seats.some(botPlays);
    const bots = asksBot ? await this.bots(settings.lang) : null;
    const now = Date.now();
    const words = wordList(settings.lang);
    const result = handle(stored.room, playerId, message, { now, rng: secureRng, words, bots });
    if (!result.ok) return socket.send(text(result.error));
    if (result.room === stored.room) return this.send(socket, stored);

    if (message.t === 'kick') {
      for (const gone of this.ctx.getWebSockets(message.playerId)) {
        gone.close(CLOSE_KICKED, 'kicked');
      }
    }
    // A new name can make someone able to take over from an absent host, and a move can bring the
    // turn to a bot.
    const next = this.watch(stored, withRoom(stored, result.room), this.online(), now);
    // One write per accepted change, never one per message (design §10).
    await this.save(next);
    this.broadcast(next);
  }

  override async webSocketClose(socket: WebSocket, code?: number): Promise<void> {
    // Answer the client's close frame, or it sees 1006 (a drop) instead of its own clean close.
    // 1005 and 1006 are never sent on the wire; close() throws if the socket is already closed.
    try {
      socket.close(code === undefined || code === 1005 || code === 1006 ? 1000 : code, 'bye');
    } catch {
      // Already closed: nothing to answer.
    }
    const stored = await this.load();
    if (!stored) return;
    const next = this.watch(stored, stored, this.online(socket), Date.now());
    if (next !== stored) await this.save(next);
    this.broadcast(next, socket);
  }

  /** A dropped network can show up as an error, so presence is sent out here too. */
  override async webSocketError(socket: WebSocket): Promise<void> {
    await this.webSocketClose(socket);
  }

  private sockets(tag?: string): WebSocket[] {
    return this.ctx.getWebSockets(tag).filter((s) => s.readyState === OPEN);
  }

  private boards(): WebSocket[] {
    return this.sockets(BOARD_TAG);
  }

  /** The ids of the players with an open socket, leaving out `gone`. */
  private online(gone?: WebSocket): Set<string> {
    const ids = this.sockets()
      .filter((s) => s !== gone)
      .map((s) => this.ctx.getTags(s)[0]!);
    return new Set(ids.filter((id) => id !== BOARD_TAG));
  }

  /** Each socket gets its own view (HN-NET-2). */
  private send(socket: WebSocket, stored: Stored, gone?: WebSocket): void {
    const tag = this.ctx.getTags(socket)[0]!;
    const viewer: Viewer =
      tag === BOARD_TAG ? { kind: 'board' } : { kind: 'player', playerId: tag };
    const boards = this.boards().filter((s) => s !== gone).length;
    const room = withPresence(stored.room, this.online(gone), boards);
    socket.send(text({ t: 'state', room: viewFor(room, viewer) }));
  }

  private broadcast(stored: Stored, gone?: WebSocket): void {
    for (const socket of this.sockets()) {
      if (socket !== gone) this.send(socket, stored, gone);
    }
  }
}
