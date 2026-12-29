// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { BOT_LANGS, THEMES, WORD_LANGS } from '@hintuition/shared';
import type { Role, Seat, Team } from '@hintuition/shared';
import {
  canAddBot,
  canSit,
  gameLink,
  isLobbyError,
  joinLink,
  pickTheme,
  supportLink,
  unseated,
} from './lobby.ts';

const seat = (n: number, team: Team, role: Role, kind: Seat['kind'] = 'human'): Seat => ({
  id: `${team}-${role}-${n}`,
  team,
  role,
  kind,
  name: `P${n}`,
  connected: true,
  ...(kind === 'human' && { playerId: `p${n}` }),
});

describe('canSit', () => {
  it('offers an empty Hinter seat and refuses a taken one', () => {
    const seats = [seat(1, 'blue', 'hinter')];
    expect(canSit(seats, 'p2', 'blue', 'hinter')).toBe(false);
    expect(canSit(seats, 'p2', 'orange', 'hinter')).toBe(true);
  });

  it('does not offer the seat a player already holds', () => {
    expect(canSit([seat(1, 'blue', 'guesser')], 'p1', 'blue', 'guesser')).toBe(false);
  });

  it('stops at five Guessers and never seats a human beside a bot Guesser', () => {
    const full = [1, 2, 3, 4, 5].map((n) => seat(n, 'blue', 'guesser'));
    expect(canSit(full.slice(1), 'p9', 'blue', 'guesser')).toBe(true);
    expect(canSit(full, 'p9', 'blue', 'guesser')).toBe(false);
    expect(canSit([seat(1, 'blue', 'guesser', 'bot')], 'p9', 'blue', 'guesser')).toBe(false);
    // Nor beside a bot that plays the seat of someone who is away (HN-ROOM-6).
    const held: Seat = { ...seat(1, 'blue', 'guesser'), away: true, byBot: true };
    expect(canSit([held], 'p9', 'blue', 'guesser')).toBe(false);
  });
});

describe('canAddBot (HN-ROOM-2)', () => {
  it('offers a place where nobody sits, and only that one', () => {
    const seats = [seat(1, 'blue', 'hinter'), seat(2, 'orange', 'guesser', 'bot')];
    expect(canAddBot(seats, 'en', 'blue', 'hinter')).toBe(false);
    expect(canAddBot(seats, 'en', 'blue', 'guesser')).toBe(true);
    expect(canAddBot(seats, 'en', 'orange', 'hinter')).toBe(true);
    expect(canAddBot(seats, 'en', 'orange', 'guesser')).toBe(false);
  });

  it('puts no bot beside a person who guesses, for a bot guesses alone', () => {
    expect(canAddBot([seat(1, 'blue', 'guesser')], 'en', 'blue', 'guesser')).toBe(false);
  });

  it('offers nothing in a word language that bots do not know', () => {
    for (const lang of WORD_LANGS) {
      expect(canAddBot([], lang, 'blue', 'hinter'), lang).toBe(BOT_LANGS.includes(lang));
    }
  });
});

describe('lobby helpers', () => {
  it('lists the players who have no seat', () => {
    const players = ['p1', 'p2'].map((playerId) => ({ playerId, name: 'A', connected: true }));
    expect(unseated(players, [seat(1, 'blue', 'hinter')]).map((p) => p.playerId)).toEqual(['p2']);
  });

  it('builds the join link under the app path', () => {
    expect(joinLink('https://example.test', '/hintuition/', 'BCDFG')).toBe(
      'https://example.test/hintuition/?room=BCDFG',
    );
    expect(joinLink('https://example.test', '/hintuition/', 'BCDFG', 'pl')).toBe(
      'https://example.test/hintuition/?room=BCDFG&lang=pl',
    );
  });

  it('builds the game’s own link, with no room in it', () => {
    expect(gameLink('https://example.test', '/hintuition/')).toBe(
      'https://example.test/hintuition/',
    );
    expect(gameLink('https://example.test', '/hintuition/', 'uk')).toBe(
      'https://example.test/hintuition/?lang=uk',
    );
  });

  it('builds the Support link to Home, with its sheet open and the TV language', () => {
    expect(supportLink('https://example.test', '/hintuition/')).toBe(
      'https://example.test/hintuition/#support',
    );
    expect(supportLink('https://example.test', '/hintuition/', 'pl')).toBe(
      'https://example.test/hintuition/?lang=pl#support',
    );
  });

  it('knows which refusals have their own text', () => {
    expect(isLobbyError('seat-taken')).toBe(true);
    expect(isLobbyError('human-guessers')).toBe(true);
    expect(isLobbyError('no-bots')).toBe(true);
    expect(isLobbyError('rate-limited')).toBe(false);
  });
});

describe('pickTheme (HN-PLAY-9)', () => {
  it('brings a different second theme with the first one picked', () => {
    expect(pickTheme([], 0, 'animals')).toEqual(['animals', 'plants']);
    for (const theme of THEMES) {
      const [first, second] = pickTheme([], 0, theme);
      expect(first).toBe(theme);
      expect(second).not.toBe(theme);
    }
  });

  it('changes one list and leaves the other', () => {
    expect(pickTheme(['animals', 'plants'], 0, 'food')).toEqual(['food', 'plants']);
    expect(pickTheme(['animals', 'plants'], 1, 'food')).toEqual(['animals', 'food']);
  });

  it('swaps the two when the other list’s theme is picked', () => {
    expect(pickTheme(['animals', 'plants'], 0, 'plants')).toEqual(['plants', 'animals']);
    expect(pickTheme(['animals', 'plants'], 1, 'animals')).toEqual(['plants', 'animals']);
  });

  it('goes back to all words', () => {
    expect(pickTheme(['animals', 'plants'], 0, null)).toEqual([]);
  });
});
