// SPDX-License-Identifier: AGPL-3.0-only

export const TEAMS = ['blue', 'orange'] as const;
export type Team = (typeof TEAMS)[number];
export type CardKind = Team | 'neutral' | 'trap';
export type Role = 'hinter' | 'guesser';
export type Level = 'easy' | 'normal' | 'hard';
export type BoardSize = '4x5' | '5x5';

/** Word-list language: a `words` code of `UI_LANGS` (languages.ts). */
export type WordLang = string;

/**
 * The word lists a room can use (HN-I18N-2), in the picker's order. English is the default and
 * the fallback. To add one, see `apps/worker/src/words/index.ts`.
 */
export const WORD_LANGS = [
  'en',
  'fr',
  'de',
  'ru',
  'id',
  'it',
  'zh',
  'yue',
  'ja',
  'ko',
  'pt',
  'es',
  'uk',
  'he',
  'fa',
  'ta',
  'hi',
  'te',
  'bn',
  'ar',
  'sw',
  'yo',
] as const;

/**
 * The word languages with bots (HN-I18N-4): those whose own bot data has passed the quality gate
 * (HN-BOT-9). In the others a room is for people only.
 */
export const BOT_LANGS: readonly WordLang[] = ['en', 'ru'];

/** The groups of words a board can be dealt from (HN-PLAY-9, D-28); the 14th is D-29's. */
export const THEMES = [
  'animals',
  'plants',
  'food',
  'home',
  'body',
  'jobs',
  'places',
  'transport',
  'earth',
  'science',
  'arts',
  'sport',
  'tales',
  'christmas26',
] as const;
export type Theme = (typeof THEMES)[number];

/** One language's card words. A word may be in several themes, or in none. */
export interface WordList {
  words: readonly string[];
  themes: Readonly<Partial<Record<Theme, readonly string[]>>>;
}

/** Card counts per board size (HN-PLAY-1, D-9). The starting team holds `starting`. */
export const BOARD_LAYOUTS: Record<
  BoardSize,
  { cols: number; rows: number; starting: number; other: number; neutral: number; trap: number }
> = {
  '4x5': { cols: 4, rows: 5, starting: 8, other: 7, neutral: 4, trap: 1 },
  '5x5': { cols: 5, rows: 5, starting: 9, other: 8, neutral: 7, trap: 1 },
};

export interface Seat {
  id: string;
  team: Team;
  role: Role;
  kind: 'human' | 'bot';
  playerId?: string;
  name: string;
  connected: boolean;
  /** A person's seat whose player has been offline for 60 s, until they return (HN-ROOM-6). */
  away?: true;
  /** A person's seat that a bot plays, by the host's choice, until they return (HN-ROOM-6). */
  byBot?: true;
}

/** A human in the room, seated or not. Nothing private belongs here: every viewer gets it. */
export interface Member {
  playerId: string;
  /** Empty until the player says hello. */
  name: string;
  connected: boolean;
}

export interface Settings {
  board: BoardSize;
  lang: WordLang;
  /** The two themes the board's words come from; none means the whole list (HN-PLAY-9). */
  themes: [] | [Theme, Theme];
  /** How the words that go together are shared between the teams (HN-PLAY-10). */
  difficulty: Level;
  hintSec: 0 | 60 | 90 | 120 | 180;
  guessSec: 0 | 60 | 90 | 120 | 180;
  botLevel: Level;
  /** Christmas 2026 (D-29, HN-SND-2): snow on every screen of the room. Off at first. */
  christmas: boolean;
}

export interface Game {
  words: string[];
  map: CardKind[];
  revealed: (Team | 'neutral' | 'trap' | null)[];
  starting: Team;
  turn: Team;
  phase: 'hint' | 'guess' | 'over';
  hint?: { word: string; count: number; seatId: string };
  revealsLeft: number;
  /** `intended`: the cards a bot's hint meant. Nobody sees them before the end (HN-BOT-8). */
  log: { team: Team; word: string; count: number; reveals: number[]; intended?: number[] }[];
  suggestions: Record<number, string[]>;
  timerEndsAt?: number;
  winner?: Team;
  endReason?: 'all-found' | 'trap';
}

export interface Room {
  code: string;
  hostPlayerId: string;
  settings: Settings;
  seats: Seat[];
  players: Member[];
  boardScreens: number;
  game?: Game;
  usedWords: string[];
  lastActivity: number;
}
