// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-29): what a reveal calls for. Santa when Blue reveals a card of its own, the
// reindeer when Orange does, the slide whistle on any other reveal. Every screen works it out from
// what it already has: which cards are revealed and, in the history, who revealed them. Nothing
// new comes from the server, and a reveal shows nothing a screen did not already know. The same
// goes for the party when a game is won (D-33): every screen sees the game end.

import type { GameView, Team } from '@hintuition/shared';

export type Cue = 'santa' | 'reindeer' | 'whistle';
export type Character = Exclude<Cue, 'whistle'>;

export const CHARACTER_OF: Record<Team, Character> = { blue: 'santa', orange: 'reindeer' };

type Reveals = Pick<GameView, 'revealed' | 'log'>;

/**
 * The cue for the newest card revealed between two views of a game, or null when none was. When
 * several come at once (a screen that was away) only the last one counts.
 */
export function cueOf(before: Reveals | undefined, after: Reveals | undefined): Cue | null {
  if (!before || !after || before.revealed.length !== after.revealed.length) return null;
  const fresh = new Set<number>();
  after.revealed.forEach((kind, card) => {
    if (kind !== null && before.revealed[card] === null) fresh.add(card);
  });
  if (fresh.size === 0) return null;
  // The history holds each turn's reveals in the order they were made.
  let last: { card: number; team: Team } | null = null;
  for (const entry of after.log) {
    for (const card of entry.reveals) if (fresh.has(card)) last = { card, team: entry.team };
  }
  if (!last) return 'whistle';
  return after.revealed[last.card] === last.team ? CHARACTER_OF[last.team] : 'whistle';
}

/**
 * Whether the game ended between two views of it: the moment of the win's party (D-33). A screen
 * that opens on a finished game saw no win, and holds no party.
 */
export function wonNow(
  before: Pick<GameView, 'phase'> | undefined,
  after: Pick<GameView, 'phase'> | undefined,
): boolean {
  return before !== undefined && before.phase !== 'over' && after?.phase === 'over';
}
