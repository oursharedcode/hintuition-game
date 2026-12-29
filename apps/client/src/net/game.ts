// SPDX-License-Identifier: AGPL-3.0-only
//
// What the game screen works out from a view. The server has the last word on every move;
// these only decide what to show and which controls to offer (HN-PLAY-3, design §7.2).

import { BOARD_LAYOUTS, takeoverError } from '@hintuition/shared';
import type { CardKind, GameView, RoomView, Seat, Team } from '@hintuition/shared';

/** The board's shape, found from its card count (20 → 4×5, 25 → 5×5). */
export function layoutOf(cards: number) {
  const layout = Object.values(BOARD_LAYOUTS).find((l) => l.cols * l.rows === cards);
  return layout ?? BOARD_LAYOUTS['4x5'];
}

/** How many of `team`'s cards are still hidden. A Guesser does not know where they are, but knows how many. */
export function cardsLeft(game: GameView, team: Team): number {
  const layout = layoutOf(game.words.length);
  const total = team === game.starting ? layout.starting : layout.other;
  return total - game.revealed.filter((kind) => kind === team).length;
}

/** The Guessers must reveal at least one card before they may end the turn (HN-PLAY-3). */
export function canEndTurn(game: GameView): boolean {
  if (game.phase !== 'guess') return false;
  const entry = game.log[game.log.length - 1];
  return entry !== undefined && entry.reveals.length > 0;
}

/** The page's tint (D-21): the turn's team colour, at 25 % while its Hinter thinks and 50 % while
 * it guesses; none once the game ends. */
export function tintOf(game: GameView): { team: Team; share: 25 | 50 } | null {
  if (game.phase === 'over') return null;
  return { team: game.turn, share: game.phase === 'guess' ? 50 : 25 };
}

/** Changes with each new hint and is 0 while no hint is up, so a screen can tell a hint arrived. */
export function hintKey(game: GameView): number {
  return game.phase === 'guess' && game.hint ? game.log.length : 0;
}

/** What this player may do now. A player with no seat only watches. */
export type Duty = 'hint' | 'guess' | 'wait' | 'watch' | 'over';

export function dutyOf(game: GameView, seat: Seat | undefined): Duty {
  if (game.phase === 'over') return 'over';
  if (!seat) return 'watch';
  if (seat.team !== game.turn) return 'wait';
  if (game.phase === 'hint') return seat.role === 'hinter' ? 'hint' : 'wait';
  return seat.role === 'guesser' ? 'guess' : 'wait';
}

export const seatOf = (room: RoomView, playerId: string): Seat | undefined =>
  room.seats.find((s) => s.kind === 'human' && s.playerId === playerId);

/**
 * The seats that this player, as host, can hand to a bot now (HN-ROOM-6): in a running game, those
 * of players who have been away for 60 s.
 */
export const takeoverSeats = (room: RoomView, playerId: string): Seat[] =>
  room.hostPlayerId === playerId
    ? room.seats.filter((seat) => takeoverError(room, seat) === null)
    : [];

/** The card this seat has picked: the one its suggestion mark is on (HN-UI-7). */
export function pickOf(game: GameView, seatId: string | undefined): number | null {
  if (!seatId) return null;
  for (const [card, seatIds] of Object.entries(game.suggestions)) {
    if (seatIds.includes(seatId)) return Number(card);
  }
  return null;
}

/**
 * The `suggest` toggles that move this seat's one pick to `card`, or take it off when `card`
 * is already the pick. A seat holds at most one pick, so tapping a new card moves it there.
 */
export function suggestTaps(game: GameView, seatId: string, card: number): number[] {
  const mine = Object.entries(game.suggestions)
    .filter(([, seatIds]) => seatIds.includes(seatId))
    .map(([c]) => Number(c));
  if (mine.includes(card)) return mine;
  return [...mine, card];
}

/** The first letter of a seat's name, for the suggestion dot (design §7.2). */
export function initialOf(seats: readonly Seat[], seatId: string): string {
  const name = seats.find((s) => s.id === seatId)?.name ?? '';
  const first = [...name.trim()][0];
  return first ? first.toLocaleUpperCase() : '?';
}

/** The share of the turn timer still to run, from 1 down to 0; null with no timer. */
export function timerShare(
  game: GameView,
  settings: RoomView['settings'],
  now: number,
): number | null {
  if (game.timerEndsAt === undefined || game.phase === 'over') return null;
  const seconds = game.phase === 'hint' ? settings.hintSec : settings.guessSec;
  if (seconds <= 0) return null;
  // The phone's own clock: a wrong clock shows a full or empty bar, never a broken one.
  return Math.min(1, Math.max(0, (game.timerEndsAt - now) / (seconds * 1000)));
}

/** The look of one card (design §7.2). Colour is never the only signal: each kind has a mark. */
export interface CardLook {
  box: string;
  mark: string;
  markColor: string;
  /** The px of the word's room that a Hinter's thicker border takes (FitText's `lost`). */
  lost: number;
}

const MARK: Record<CardKind, string> = { blue: '▲', orange: '■', neutral: '', trap: '✕' };

/** A white card with a flat tint laid over it: give the tint as `from-…/N to-…/N`. */
const ON_WHITE = 'bg-paper bg-linear-to-b';

/**
 * `hinter`: the card is on a Hinter's own screen (D-33, owner's request). There every border is
 * twice as thick, so the map reads at a glance: 8 px in place of 4 for a team's card and the trap,
 * 4 in place of 2 for a neutral or a revealed card. The trap still hidden is filled with ink, with
 * white words, where every other screen keeps it white. The cards and the gaps between them keep
 * their size, so a border grows inwards and takes `lost` px of the word's room; FitText keeps the
 * word's font all the same, and draws it that much narrower.
 */
export function cardLook(kind: CardKind | null, revealed: boolean, hinter = false): CardLook {
  const thin = hinter ? { edge: 'border-4', lost: 4 } : { edge: 'border-2', lost: 0 };
  const thick = hinter ? { edge: 'border-8', lost: 8 } : { edge: 'border-4', lost: 0 };
  if (revealed && kind) {
    // Team cards fill with a strong tint and keep ink words: white on orange is only 3.6:1,
    // short of AA's 4.5:1 (HN-UI-5), and blue matches orange so the teams look alike. Each tint
    // is laid on the card's own white, so the tinted page (D-21) never shows through: blue at
    // 60 % over a blue page would take ink words below 4.5:1.
    // A neutral card is grey with white words (D-26). Ink at 65 % on the card's white is the
    // lightest grey that still gives white words 4.5:1 (it gives 4.7:1); at 40 % it is 2.4:1.
    const fill: Record<CardKind, string> = {
      blue: `${ON_WHITE} from-blue/60 to-blue/60 text-ink ${thin.edge} border-blue`,
      orange: `${ON_WHITE} from-orange/60 to-orange/60 text-ink ${thin.edge} border-orange`,
      neutral: `${ON_WHITE} from-ink/65 to-ink/65 text-paper ${thin.edge} border-ink/65`,
      trap: `bg-ink text-paper ${thin.edge} border-ink`,
    };
    return { box: fill[kind], mark: MARK[kind], markColor: '', lost: thin.lost };
  }
  // Unrevealed. A Guesser sees no kind; a Hinter sees the full map, and so does everyone once the
  // game is over.
  switch (kind) {
    case 'blue':
      return {
        box: `bg-paper ${thick.edge} border-blue`,
        mark: MARK.blue,
        markColor: 'text-blue',
        lost: thick.lost,
      };
    case 'orange':
      return {
        box: `bg-paper ${thick.edge} border-orange`,
        mark: MARK.orange,
        markColor: 'text-orange',
        lost: thick.lost,
      };
    case 'neutral':
      return {
        box: `bg-paper ${thin.edge} border-dashed border-ink`,
        mark: '',
        markColor: '',
        lost: thin.lost,
      };
    case 'trap':
      return hinter
        ? {
            box: 'bg-ink text-paper border-8 border-ink',
            mark: MARK.trap,
            markColor: '',
            lost: thick.lost,
          }
        : { box: 'bg-paper border-4 border-ink', mark: MARK.trap, markColor: 'text-ink', lost: 0 };
    default:
      return { box: 'bg-paper border border-ink', mark: '', markColor: '', lost: 0 };
  }
}

export const TEAM_MARK: Record<Team, string> = { blue: '▲', orange: '■' };

/**
 * One log entry's cards, each with its kind's mark: those revealed, and those a bot aimed at
 * (HN-BOT-8), which a view carries only once the game is over. A mark stays on its word's line:
 * the space between them does not break.
 */
export function logCards(game: GameView, entry: GameView['log'][number]) {
  const named = (card: number) => {
    const kind = game.map[card];
    return `${kind ? MARK[kind] : ''}\u00a0${game.words[card] ?? ''}`.trim();
  };
  return {
    revealed: entry.reveals.map(named),
    intended: (entry.intended ?? []).map(named),
  };
}

/** The refusals the game screen has its own words for. */
export const GAME_ERRORS = [
  'empty',
  'has-space',
  'too-long',
  'has-digit',
  'bad-char',
  'same-as-card',
  'contains-card',
  'inside-card',
  'game-over',
  'wrong-phase',
  'bad-count',
  'bad-card',
  'already-revealed',
  'no-reveal-yet',
  'not-your-team',
  'wrong-role',
  'not-seated',
  'no-game',
] as const;
export type GameError = (typeof GAME_ERRORS)[number];

export const isGameError = (code: string): code is GameError =>
  (GAME_ERRORS as readonly string[]).includes(code);
