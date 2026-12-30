// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hinter's nudge (D-52, HN-SND-3), on a screen whose interface is Russian: when a Hinter has
// thought about a hint for 30 s, a picture passes over the screen and says a line. There are two
// pictures, and each Hinter's take turns, hint by hint. Every screen works out which one is due
// from what it already has, so every Russian screen of a room shows the same picture, and nothing
// new comes from the server. The first picture's line has three voices, which follow one another
// each time a screen shows it; the second picture has one. A screen in another language loads
// none of this: this file too is fetched with NudgeShow.tsx alone, and the first load has only
// net/nudgeLang.ts.

import type { GameView } from '@hintuition/shared';

/** How long a Hinter may think before the nudge comes. */
export const NUDGE_AFTER_MS = 30_000;

/** How long before it comes a screen fetches its picture and its sound. */
export const NUDGE_LOAD_MS = 10_000;

/** The four recordings of the two lines, named as their files are (`public/sound/*.mp3`). */
export type NudgeSound =
  'ne_dumay_cartoon' | 'ne_dumay_woman' | 'ne_dumay_higher' | 'vremya_higher';

/** One recording of a picture's line. */
export interface Voice {
  sound: NudgeSound;
  /** How long the line lasts, in ms: the picture stays in the middle for as long. */
  lasts: number;
}

export interface Nudge {
  /** `public/sound/<picture>.webp`. */
  picture: 'table01' | 'table02';
  /** The side it comes in from. It goes out by the other one. */
  from: 'left' | 'right';
  /** How wide it is drawn, in px on a phone. */
  width: number;
  /** The file's own width and height, which give the picture its shape before it loads. */
  pixels: readonly [number, number];
  /** Its line, in the voices it has, in the order the owner chose them. */
  voices: readonly Voice[];
}

export const NUDGES: readonly [Nudge, Nudge] = [
  // «Не думай! Не думай!»: from the right, as Santa walks.
  {
    picture: 'table02',
    from: 'right',
    width: 216,
    pixels: [576, 415],
    voices: [
      { sound: 'ne_dumay_cartoon', lasts: 2180 },
      { sound: 'ne_dumay_woman', lasts: 2320 },
      { sound: 'ne_dumay_higher', lasts: 3710 },
    ],
  },
  // «Цигель, цигель! Время, товарищи!»: from the left.
  {
    picture: 'table01',
    from: 'left',
    width: 300,
    pixels: [800, 410],
    voices: [{ sound: 'vremya_higher', lasts: 3030 }],
  },
];

/**
 * What tells one wait for a hint from the next, or null while the game waits for no hint. It
 * stays the same for as long as one Hinter thinks about one hint.
 */
export function waitOf(game: Pick<GameView, 'phase' | 'turn' | 'log'> | undefined): string | null {
  return game?.phase === 'hint' ? `${game.turn} ${game.log.length}` : null;
}

/**
 * The nudge of the hint that a game waits for. Each Hinter's two pictures take turns: the first
 * one while the team's first hint is awaited, the second one for its second hint, and so on. So a
 * Hinter who plays against bots, the only one to think for long, sees both. What counts is the
 * hints that the team has given, which every screen has: a turn whose time ran out with no hint
 * brings the same picture again.
 */
export function nudgeOf(game: Pick<GameView, 'turn' | 'log'>): Nudge {
  const given = game.log.filter((hint) => hint.team === game.turn).length;
  return NUDGES[given % 2 === 0 ? 0 : 1];
}

/**
 * The voice of a picture's line when a screen has shown that picture `times` times before: the
 * first voice the first time, the second one the second time, and round again after the last.
 */
export function voiceOf(nudge: Nudge, times: number): Voice {
  return nudge.voices[times % nudge.voices.length]!;
}
