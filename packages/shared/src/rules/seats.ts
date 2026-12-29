// SPDX-License-Identifier: AGPL-3.0-only
import { dealBoard } from './board.ts';
import type { Rng } from './rng.ts';
import { applyAction, otherTeam, startGame, type TurnError } from './turn.ts';
import {
  BOT_LANGS,
  TEAMS,
  type Game,
  type Level,
  type Role,
  type Room,
  type Seat,
  type Team,
  type WordList,
} from './types.ts';

/** Most Guessers one team can seat (HN-ROOM-2). */
export const MAX_GUESSERS = 5;

export type LineupError =
  | 'bad-hinters' // a team has no Hinter, or more than one (HN-ROOM-2)
  | 'no-guesser' // a team has no Guesser (HN-ROOM-3)
  | 'too-many-guessers'
  | 'mixed-guessers' // a bot Guesser next to another Guesser (HN-ROOM-2)
  | 'no-human'; // at least one seat must be human (HN-ROOM-3)

export type SeatError =
  | 'game-running' // seats change only in the lobby
  | 'not-host'
  | 'seat-taken'
  | 'team-full'
  | 'bot-guesser' // the team's Guessers are a bot, so no human can join them
  | 'human-guessers' // the team has human Guessers, so no bot can join them
  | 'no-bots' // the room's word language has no bots (HN-I18N-4)
  | 'not-seated'
  | 'no-such-player'
  | 'no-such-seat'
  | 'not-a-bot'
  | 'no-game' // a bot takes a person's seat only while a game is played (HN-ROOM-6)
  | 'not-a-person' // a bot plays the seat already
  | 'not-away'; // the seat's player has not been offline for 60 s

export type StartError = LineupError | 'not-host' | 'game-running';
export type ActError = TurnError | 'no-game' | 'not-seated' | 'not-your-team' | 'wrong-role';

export type SeatResult = { ok: true; room: Room } | { ok: false; error: SeatError };
export type StartResult = { ok: true; room: Room } | { ok: false; error: StartError };
export type ActResult = { ok: true; room: Room } | { ok: false; error: ActError };

/**
 * A move that a seat makes in a running game. Who is acting is passed separately. Only a bot says
 * which cards its hint means, and only a bot passes.
 */
export type PlayerAction =
  | { t: 'hint'; word: string; count: number; intended?: number[] }
  | { t: 'pass' }
  | { t: 'suggest'; card: number }
  | { t: 'reveal'; card: number }
  | { t: 'endTurn' };

const teamSeats = (seats: readonly Seat[], team: Team, role: Role): Seat[] =>
  seats.filter((s) => s.team === team && s.role === role);

export const seatOfPlayer = (room: Room, playerId: string): Seat | undefined =>
  room.seats.find((s) => s.kind === 'human' && s.playerId === playerId);

/** Whether a bot plays the seat: a bot's own, or a person's that a bot holds for them (HN-ROOM-6). */
export const botPlays = (seat: Pick<Seat, 'kind' | 'byBot'>): boolean =>
  seat.kind === 'bot' || seat.byBot === true;

/** The bot whose move it is, or undefined when a person must move or nobody can. */
export function botToMove({ game, seats }: Room): Seat | undefined {
  if (!game || game.phase === 'over') return undefined;
  const role: Role = game.phase === 'hint' ? 'hinter' : 'guesser';
  return teamSeats(seats, game.turn, role).find(botPlays);
}

/** Whether the line-up can start a game (HN-ROOM-2, -3). Returns the first problem, or null. */
export function checkLineup(seats: readonly Seat[]): LineupError | null {
  for (const team of TEAMS) {
    if (teamSeats(seats, team, 'hinter').length !== 1) return 'bad-hinters';
    const guessers = teamSeats(seats, team, 'guesser');
    if (guessers.length === 0) return 'no-guesser';
    if (guessers.length > MAX_GUESSERS) return 'too-many-guessers';
    if (guessers.length > 1 && guessers.some(botPlays)) return 'mixed-guessers';
  }
  return seats.some((s) => s.kind === 'human') ? null : 'no-human';
}

/**
 * The lobby start move (HN-ROOM-3). `wordList` is the room language's whole list: the settings
 * and the words already used in the room decide which of them are dealt.
 */
export function startRoom(
  room: Room,
  playerId: string,
  wordList: WordList,
  rng: Rng,
  now: number,
): StartResult {
  if (playerId !== room.hostPlayerId) return { ok: false, error: 'not-host' };
  if (room.game) return { ok: false, error: 'game-running' };
  const problem = checkLineup(room.seats);
  if (problem) return { ok: false, error: problem };
  const { board, usedWords } = dealBoard(room.settings, wordList, room.usedWords, rng);
  return { ok: true, room: { ...room, usedWords, game: startGame(board, now, room.settings) } };
}

export type RematchError = 'not-host' | 'not-over';
export type RematchResult = { ok: true; room: Room } | { ok: false; error: RematchError };

/**
 * The rematch move (HN-PLAY-7): the host sends a finished game back to the lobby. The seats
 * stay as they are, or with `swap` every seat changes team and each team's Hinter role passes
 * to its first human Guesser. Bots keep their roles, in a person's seat too. `usedWords` is kept
 * (HN-PLAY-6).
 */
export function rematch(room: Room, playerId: string, swap: boolean): RematchResult {
  if (playerId !== room.hostPlayerId) return { ok: false, error: 'not-host' };
  if (room.game?.phase !== 'over') return { ok: false, error: 'not-over' };
  const next: Room = { ...room, seats: swap ? swapSeats(room.seats) : room.seats };
  delete next.game;
  return { ok: true, room: next };
}

function swapSeats(seats: readonly Seat[]): Seat[] {
  const moved = seats.map((s): Seat => ({ ...s, team: otherTeam(s.team) }));
  for (const team of TEAMS) {
    const person = (role: Role) =>
      moved.findIndex((s) => s.team === team && s.role === role && !botPlays(s));
    const old = person('hinter');
    if (old < 0 || person('guesser') < 0) continue;
    // The old Hinter joins the Guessers last, so the role goes round the team in turn.
    const [former] = moved.splice(old, 1);
    const at = person('guesser');
    moved[at] = { ...moved[at]!, role: 'hinter' };
    moved.push({ ...former!, role: 'guesser' });
  }
  const done: Seat[] = [];
  for (const s of moved) done.push({ ...s, id: freeId(done, s.team, s.role) });
  return done;
}

/**
 * A seat's move in a running game, a person's or a bot's. Only the turn team's Hinter may hint or
 * pass, and only its Guessers may suggest, reveal or end the turn. Any Guesser of the team may act:
 * there is no captain (owner decision, Step 7). `seatId` is the acting seat: the server finds it.
 */
export function applyPlayerAction(
  room: Room,
  seatId: string,
  action: PlayerAction,
  now: number,
): ActResult {
  const game = room.game;
  if (!game) return { ok: false, error: 'no-game' };
  const seat = room.seats.find((s) => s.id === seatId);
  if (!seat) return { ok: false, error: 'not-seated' };
  if (game.phase === 'over') return { ok: false, error: 'game-over' };
  if (seat.team !== game.turn) return { ok: false, error: 'not-your-team' };
  const role: Role = action.t === 'hint' || action.t === 'pass' ? 'hinter' : 'guesser';
  if (seat.role !== role) return { ok: false, error: 'wrong-role' };
  const turnAction =
    action.t === 'hint' || action.t === 'suggest' ? { ...action, seatId: seat.id } : action;
  const result = applyAction(game, turnAction, now, room.settings);
  if (!result.ok) return result;
  return { ok: true, room: { ...room, game: result.game } };
}

// ---- Seat changes (lobby only) -------------------------------------------------------------

const seatOk = (room: Room): SeatResult => ({ ok: true, room });
const seatFail = (error: SeatError): SeatResult => ({ ok: false, error });

function freeId(seats: readonly Seat[], team: Team, role: Role): string {
  for (let n = 1; ; n++) {
    const id = `${team}-${role}-${n}`;
    if (!seats.some((s) => s.id === id)) return id;
  }
}

/**
 * Whether a seat can be added to the team, given the seats already there. `bot` says that a bot
 * plays the new seat.
 */
function canAdd(seats: readonly Seat[], team: Team, role: Role, bot: boolean): SeatError | null {
  const same = teamSeats(seats, team, role);
  if (role === 'hinter') return same.length > 0 ? 'seat-taken' : null;
  if (same.some(botPlays)) return bot ? 'seat-taken' : 'bot-guesser';
  if (bot) return same.length > 0 ? 'human-guessers' : null;
  return same.length >= MAX_GUESSERS ? 'team-full' : null;
}

function addSeat(
  room: Room,
  seats: Seat[],
  team: Team,
  role: Role,
  seat: Pick<Seat, 'kind' | 'name' | 'playerId' | 'away' | 'byBot'>,
): SeatResult {
  const error = canAdd(seats, team, role, botPlays(seat));
  if (error) return seatFail(error);
  const next: Seat = { id: freeId(seats, team, role), team, role, connected: true, ...seat };
  return seatOk({ ...room, seats: [...seats, next] });
}

/**
 * A human takes a seat, leaving any seat they held (design §5 `seat`). When the host moves someone
 * who is away, the new seat is still marked as theirs was (HN-ROOM-6).
 */
export function takeSeat(
  room: Room,
  playerId: string,
  name: string,
  team: Team,
  role: Role,
): SeatResult {
  if (room.game) return seatFail('game-running');
  const held = seatOfPlayer(room, playerId);
  const others = room.seats.filter((s) => s !== held);
  // Taking the seat you already hold changes nothing.
  if (held && held.team === team && held.role === role) return seatOk(room);
  const { away, byBot } = held ?? {};
  const marks = { ...(away && { away }), ...(byBot && { byBot }) };
  return addSeat(room, others, team, role, { kind: 'human', name, playerId, ...marks });
}

export function leaveSeat(room: Room, playerId: string): SeatResult {
  if (room.game) return seatFail('game-running');
  const held = seatOfPlayer(room, playerId);
  if (!held) return seatFail('not-seated');
  return seatOk({ ...room, seats: room.seats.filter((s) => s !== held) });
}

/** The host moves a named player, seated or not, to a seat (design §5 `move`). */
export function movePlayer(
  room: Room,
  hostId: string,
  playerId: string,
  team: Team,
  role: Role,
): SeatResult {
  if (hostId !== room.hostPlayerId) return seatFail('not-host');
  const player = room.players.find((p) => p.playerId === playerId);
  if (!player?.name) return seatFail('no-such-player');
  return takeSeat(room, playerId, player.name, team, role);
}

/** A bot's seat name carries its level, as "Bot · Easy". */
export const botName = (level: Level): string =>
  `Bot · ${level[0]!.toUpperCase()}${level.slice(1)}`;

export function addBot(room: Room, hostId: string, team: Team, role: Role): SeatResult {
  if (hostId !== room.hostPlayerId) return seatFail('not-host');
  if (room.game) return seatFail('game-running');
  if (!BOT_LANGS.includes(room.settings.lang)) return seatFail('no-bots');
  const name = botName(room.settings.botLevel);
  return addSeat(room, room.seats, team, role, { kind: 'bot', name });
}

export function removeBot(room: Room, hostId: string, seatId: string): SeatResult {
  if (hostId !== room.hostPlayerId) return seatFail('not-host');
  if (room.game) return seatFail('game-running');
  const seat = room.seats.find((s) => s.id === seatId);
  if (!seat) return seatFail('no-such-seat');
  if (seat.kind !== 'bot') return seatFail('not-a-bot');
  return seatOk({ ...room, seats: room.seats.filter((s) => s !== seat) });
}

/**
 * Why a bot cannot take this seat over, or null when it can (HN-ROOM-6): in a running game, the
 * seat of a person who has been away for 60 s. A Guesser's seat goes to a bot only when the team
 * has no other Guesser, for a bot guesses alone (HN-ROOM-2). The client asks too, to offer the
 * host the button.
 */
export function takeoverError(
  room: {
    seats: readonly Seat[];
    settings: Pick<Room['settings'], 'lang'>;
    game?: Pick<Game, 'phase'>;
  },
  seat: Seat,
): SeatError | null {
  if (!room.game || room.game.phase === 'over') return 'no-game';
  if (!BOT_LANGS.includes(room.settings.lang)) return 'no-bots';
  if (botPlays(seat)) return 'not-a-person';
  if (!seat.away) return 'not-away';
  const alone = seat.role === 'hinter' || teamSeats(room.seats, seat.team, seat.role).length === 1;
  return alone ? null : 'human-guessers';
}

/**
 * The host hands the seat of a player who is away to a bot (design §5 `botTakeover`). The seat
 * stays the player's: it keeps their name, and they have it back when they return.
 */
export function botTakeover(room: Room, hostId: string, seatId: string): SeatResult {
  if (hostId !== room.hostPlayerId) return seatFail('not-host');
  const seat = room.seats.find((s) => s.id === seatId);
  if (!seat) return seatFail('no-such-seat');
  const error = takeoverError(room, seat);
  if (error) return seatFail(error);
  const seats = room.seats.map((s): Seat => (s === seat ? { ...s, byBot: true } : s));
  return seatOk({ ...room, seats });
}
