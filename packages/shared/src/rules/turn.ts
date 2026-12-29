// SPDX-License-Identifier: AGPL-3.0-only
import type { Board } from './board.ts';
import type { Game, Settings, Team } from './types.ts';

/** The timer part of the room settings. 0 means no timer (D-10). */
export type TimerSettings = Pick<Settings, 'hintSec' | 'guessSec'>;

/**
 * A move in a running game (design §4). The caller has already checked who is acting and,
 * for a hint, the word itself (HN-PLAY-5). `timeout` is sent when a timer alarm fires, and `pass`
 * by a bot Hinter that has no word to say. `intended` is what a bot's hint means (HN-BOT-8).
 */
export type GameAction =
  | { t: 'hint'; word: string; count: number; seatId: string; intended?: number[] }
  | { t: 'pass' }
  | { t: 'suggest'; card: number; seatId: string }
  | { t: 'reveal'; card: number }
  | { t: 'endTurn' }
  | { t: 'timeout' };

export type TurnError =
  | 'game-over'
  | 'wrong-phase'
  | 'bad-count'
  | 'bad-card'
  | 'already-revealed'
  | 'no-reveal-yet'
  | 'timer-not-due';

export type TurnResult = { ok: true; game: Game } | { ok: false; error: TurnError };

export const otherTeam = (team: Team): Team => (team === 'blue' ? 'orange' : 'blue');

const ok = (game: Game): TurnResult => ({ ok: true, game });
const fail = (error: TurnError): TurnResult => ({ ok: false, error });

/** A copy of `game` with the timer set `seconds` from `now`, or with no timer when 0. */
function withTimer(game: Game, seconds: number, now: number): Game {
  const next = { ...game };
  if (seconds > 0) next.timerEndsAt = now + seconds * 1000;
  else delete next.timerEndsAt;
  return next;
}

/** The other team's hint phase: no hint, no reveals left, no suggestions, a fresh hint timer. */
function passTurn(game: Game, now: number, timers: TimerSettings): Game {
  const next: Game = {
    ...game,
    turn: otherTeam(game.turn),
    phase: 'hint',
    revealsLeft: 0,
    suggestions: {},
  };
  delete next.hint;
  return withTimer(next, timers.hintSec, now);
}

function finish(game: Game, winner: Team, endReason: NonNullable<Game['endReason']>): Game {
  const next: Game = {
    ...game,
    phase: 'over',
    revealsLeft: 0,
    suggestions: {},
    winner,
    endReason,
  };
  delete next.timerEndsAt;
  return next;
}

const allFound = (game: Game, team: Team): boolean =>
  game.map.every((kind, i) => kind !== team || game.revealed[i] !== null);

const revealsThisTurn = (game: Game): number => game.log[game.log.length - 1]!.reveals.length;

/** A new game on `board`: the starting team's hint phase (HN-PLAY-2). */
export function startGame(board: Board, now: number, timers: TimerSettings): Game {
  const game: Game = {
    words: [...board.words],
    map: [...board.map],
    revealed: board.map.map(() => null),
    starting: board.starting,
    turn: board.starting,
    phase: 'hint',
    revealsLeft: 0,
    log: [],
    suggestions: {},
  };
  return withTimer(game, timers.hintSec, now);
}

function giveHint(
  game: Game,
  action: Extract<GameAction, { t: 'hint' }>,
  now: number,
  timers: TimerSettings,
): TurnResult {
  const { word, count, seatId, intended } = action;
  if (game.phase !== 'hint') return fail('wrong-phase');
  if (!Number.isInteger(count) || count < 1 || count > 9) return fail('bad-count');
  const next: Game = {
    ...game,
    phase: 'guess',
    hint: { word, count, seatId },
    revealsLeft: count + 1,
    log: [
      ...game.log,
      { team: game.turn, word, count, reveals: [], ...(intended && { intended }) },
    ],
  };
  return ok(withTimer(next, timers.guessSec, now));
}

/** The turn passes with no hint given, as when the hint timer runs out. */
function pass(game: Game, now: number, timers: TimerSettings): TurnResult {
  if (game.phase !== 'hint') return fail('wrong-phase');
  return ok(passTurn(game, now, timers));
}

/** Toggles a Guesser's suggestion mark on a card (HN-UI-7). It never moves the turn or timer. */
function suggest(game: Game, card: number, seatId: string): TurnResult {
  if (game.phase !== 'guess') return fail('wrong-phase');
  if (!Number.isInteger(card) || card < 0 || card >= game.map.length) return fail('bad-card');
  if (game.revealed[card] !== null) return fail('already-revealed');
  const suggestions = { ...game.suggestions };
  const seatIds = suggestions[card] ?? [];
  const rest = seatIds.filter((id) => id !== seatId);
  if (rest.length === seatIds.length) suggestions[card] = [...seatIds, seatId];
  else if (rest.length > 0) suggestions[card] = rest;
  else delete suggestions[card];
  return ok({ ...game, suggestions });
}

function reveal(game: Game, card: number, now: number, timers: TimerSettings): TurnResult {
  if (game.phase !== 'guess') return fail('wrong-phase');
  if (!Number.isInteger(card) || card < 0 || card >= game.map.length) return fail('bad-card');
  if (game.revealed[card] !== null) return fail('already-revealed');

  const kind = game.map[card]!;
  const revealed = game.revealed.slice();
  revealed[card] = kind;
  const entry = game.log[game.log.length - 1]!;
  const suggestions = { ...game.suggestions };
  delete suggestions[card];
  const next: Game = {
    ...game,
    revealed,
    revealsLeft: game.revealsLeft - 1,
    log: [...game.log.slice(0, -1), { ...entry, reveals: [...entry.reveals, card] }],
    suggestions,
  };

  if (kind === 'trap') return ok(finish(next, otherTeam(game.turn), 'trap'));
  if (kind !== 'neutral' && allFound(next, kind)) return ok(finish(next, kind, 'all-found'));
  if (kind === game.turn && next.revealsLeft > 0) return ok(next);
  return ok(passTurn(next, now, timers));
}

function endTurn(game: Game, now: number, timers: TimerSettings): TurnResult {
  if (game.phase !== 'guess') return fail('wrong-phase');
  if (revealsThisTurn(game) === 0) return fail('no-reveal-yet');
  return ok(passTurn(game, now, timers));
}

/**
 * A timer alarm (HN-PLAY-8). The turn passes only when the current timer has run out, so an
 * early alarm, or one left over from an earlier turn, changes nothing.
 */
function timeout(game: Game, now: number, timers: TimerSettings): TurnResult {
  if (game.timerEndsAt === undefined || now < game.timerEndsAt) return fail('timer-not-due');
  return ok(passTurn(game, now, timers));
}

/**
 * The turn state machine (design §4, HN-PLAY-3, -4, -8). Pure: it returns a new game and
 * never changes `game`. `now` is in milliseconds.
 */
export function applyAction(
  game: Game,
  action: GameAction,
  now: number,
  timers: TimerSettings,
): TurnResult {
  if (game.phase === 'over') return fail('game-over');
  switch (action.t) {
    case 'hint':
      return giveHint(game, action, now, timers);
    case 'pass':
      return pass(game, now, timers);
    case 'suggest':
      return suggest(game, action.card, action.seatId);
    case 'reveal':
      return reveal(game, action.card, now, timers);
    case 'endTurn':
      return endTurn(game, now, timers);
    case 'timeout':
      return timeout(game, now, timers);
  }
}
