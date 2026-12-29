// SPDX-License-Identifier: AGPL-3.0-only
//
// What the lobby works out from a view. The server has the last word on every seat and on
// Start; these only decide which controls are worth offering (HN-ROOM-2).

import { BOT_LANGS, botPlays, MAX_GUESSERS } from '@hintuition/shared';
import type { Member, Role, Seat, Settings, Team, Theme } from '@hintuition/shared';

export const seatsAt = (seats: readonly Seat[], team: Team, role: Role): Seat[] =>
  seats.filter((s) => s.team === team && s.role === role);

/** Whether this player could sit there: the one Hinter seat, or up to five human Guessers. */
export function canSit(seats: readonly Seat[], playerId: string, team: Team, role: Role): boolean {
  const there = seatsAt(seats, team, role);
  if (there.some((s) => s.playerId === playerId)) return false;
  if (role === 'hinter') return there.length === 0;
  return there.length < MAX_GUESSERS && !there.some(botPlays);
}

/**
 * Whether the host could put a bot there: in a word language that bots know, and where nobody
 * sits yet, for a bot guesses alone.
 */
export const canAddBot = (
  seats: readonly Seat[],
  wordLang: Settings['lang'],
  team: Team,
  role: Role,
): boolean => BOT_LANGS.includes(wordLang) && seatsAt(seats, team, role).length === 0;

export const unseated = (players: readonly Member[], seats: readonly Seat[]): Member[] =>
  players.filter((p) => !seats.some((s) => s.playerId === p.playerId));

/**
 * `base` is the app's path, with its slashes: `/hintuition/` (HN-ROOM-1). `lang` is the host's
 * interface language, so an invited player's Home opens in it (D-19).
 */
export const joinLink = (origin: string, base: string, code: string, lang?: string): string =>
  `${origin}${base}?room=${code}${lang ? `&lang=${lang}` : ''}`;

/** The game's own address, to tell a friend about it (D-40), in the teller's language. */
export const gameLink = (origin: string, base: string, lang?: string): string =>
  `${origin}${base}${lang ? `?lang=${lang}` : ''}`;

/**
 * The Home page with the Support sheet open (D-24): the Board screen's QR code. It goes to Home,
 * not to the Board's room, so a phone that scans it is not pulled into the game. `lang` keeps the
 * TV's interface language.
 */
export const supportLink = (origin: string, base: string, lang?: string): string =>
  `${origin}${base}${lang ? `?lang=${lang}` : ''}#support`;

/** The theme that joins each one when the host picks it first: a pair that plays well. */
const PARTNER: Record<Theme, Theme> = {
  animals: 'plants',
  plants: 'animals',
  food: 'transport',
  transport: 'food',
  jobs: 'home',
  home: 'jobs',
  earth: 'places',
  places: 'earth',
  science: 'tales',
  tales: 'science',
  body: 'sport',
  sport: 'body',
  arts: 'science',
  christmas26: 'tales',
};

/**
 * The room's themes after the host picks `theme` in the first list (0) or the second (1); null is
 * "All words". Themes come in twos (HN-PLAY-9), so the first one picked brings its partner, and
 * picking the other list's theme swaps the two.
 */
export function pickTheme(
  themes: Settings['themes'],
  at: 0 | 1,
  theme: Theme | null,
): Settings['themes'] {
  if (!theme) return [];
  const other = themes[1 - at];
  const beside = (other === theme ? themes[at] : other) ?? PARTNER[theme];
  return at === 0 ? [theme, beside] : [beside, theme];
}

/** The refusals the lobby has its own words for. */
export const LOBBY_ERRORS = [
  'seat-taken',
  'team-full',
  'bot-guesser',
  'human-guessers',
  'no-bots',
  'not-host',
  'game-running',
  'no-such-player',
  'bad-hinters',
  'no-guesser',
  'too-many-guessers',
  'mixed-guessers',
  'no-human',
] as const;
export type LobbyError = (typeof LOBBY_ERRORS)[number];

export const isLobbyError = (code: string): code is LobbyError =>
  (LOBBY_ERRORS as readonly string[]).includes(code);
