// SPDX-License-Identifier: AGPL-3.0-only
import type { CardKind, Game, Member, Room, Seat, Team } from './types.ts';

/**
 * Who a snapshot is for. A socket is either a player (found by `playerId`) or a Board screen.
 * A player with no seat sees what a Board screen sees.
 */
export type Viewer = { kind: 'player'; playerId: string } | { kind: 'board' };

export type HintLogEntry = Game['log'][number];

/** The game as one viewer may see it (design §3, Views). */
export interface GameView {
  words: string[];
  /** The card map, with `null` for each card this viewer must not know. */
  map: (CardKind | null)[];
  revealed: Game['revealed'];
  starting: Team;
  turn: Team;
  phase: Game['phase'];
  hint?: Game['hint'];
  revealsLeft: number;
  /** `intended` (a bot's target cards) is sent only once the game is over (HN-BOT-8). */
  log: HintLogEntry[];
  /** Only the viewer's own team's suggestions, and none once the game is over (HN-UI-7). */
  suggestions: Record<number, string[]>;
  timerEndsAt?: number;
  winner?: Team;
  endReason?: Game['endReason'];
}

/** The room as one viewer may see it. `usedWords` stays on the server. */
export interface RoomView {
  code: string;
  hostPlayerId: string;
  settings: Room['settings'];
  seats: Seat[];
  /** Everyone who has given a name, so the lobby can show who has no seat. */
  players: Member[];
  boardScreens: number;
  lastActivity: number;
  game?: GameView;
}

/**
 * The snapshot one socket receives (HN-NET-2, HN-UI-6). Fields are copied one by one, so a
 * field added to `Game` or `Room` later stays on the server until it is added here.
 */
export function viewFor(room: Room, viewer: Viewer): RoomView {
  const view: RoomView = {
    code: room.code,
    hostPlayerId: room.hostPlayerId,
    settings: { ...room.settings, themes: [...room.settings.themes] },
    seats: room.seats.map((seat) => ({ ...seat })),
    players: room.players
      .filter((p) => p.name !== '')
      .map((p) => ({ playerId: p.playerId, name: p.name, connected: p.connected })),
    boardScreens: room.boardScreens,
    lastActivity: room.lastActivity,
  };
  if (room.game) view.game = gameView(room.game, seatOf(room, viewer), room.seats);
  return view;
}

/** The viewer's seat, or undefined for a Board screen or a player with no seat. */
function seatOf(room: Room, viewer: Viewer): Seat | undefined {
  if (viewer.kind === 'board') return undefined;
  return room.seats.find((seat) => seat.kind === 'human' && seat.playerId === viewer.playerId);
}

function gameView(game: Game, seat: Seat | undefined, seats: Seat[]): GameView {
  const over = game.phase === 'over';
  const fullMap = over || seat?.role === 'hinter';
  const view: GameView = {
    words: game.words.slice(),
    map: fullMap ? game.map.slice() : game.revealed.slice(),
    revealed: game.revealed.slice(),
    starting: game.starting,
    turn: game.turn,
    phase: game.phase,
    revealsLeft: game.revealsLeft,
    log: game.log.map((entry) => logEntry(entry, over)),
    suggestions: over || !seat ? {} : teamSuggestions(game.suggestions, seat.team, seats),
  };
  if (game.hint) view.hint = { ...game.hint };
  if (game.timerEndsAt !== undefined) view.timerEndsAt = game.timerEndsAt;
  if (game.winner) view.winner = game.winner;
  if (game.endReason) view.endReason = game.endReason;
  return view;
}

function logEntry(entry: HintLogEntry, over: boolean): HintLogEntry {
  const out: HintLogEntry = {
    team: entry.team,
    word: entry.word,
    count: entry.count,
    reveals: entry.reveals.slice(),
  };
  if (over && entry.intended) out.intended = entry.intended.slice();
  return out;
}

/** Suggestions made from `team`'s seats; cards left with none are dropped. */
function teamSuggestions(
  suggestions: Game['suggestions'],
  team: Team,
  seats: Seat[],
): Record<number, string[]> {
  const ownSeats = new Set(seats.filter((seat) => seat.team === team).map((seat) => seat.id));
  const out: Record<number, string[]> = {};
  for (const [card, seatIds] of Object.entries(suggestions)) {
    const own = seatIds.filter((id) => ownSeats.has(id));
    if (own.length > 0) out[Number(card)] = own;
  }
  return out;
}
