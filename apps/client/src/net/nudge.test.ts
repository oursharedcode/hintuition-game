// SPDX-License-Identifier: AGPL-3.0-only

import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { GameView, Team } from '@hintuition/shared';
import { NUDGES, nudgeOf, voiceOf, waitOf } from './nudge.ts';

type Wait = Pick<GameView, 'phase' | 'turn' | 'log'>;

const TEAMS: Team[] = ['blue', 'orange'];

/** A game that `turn` plays now, after hints of the teams in `given`, in that order. */
function after(given: readonly Team[], turn: Team, phase: GameView['phase'] = 'hint'): Wait {
  return { phase, turn, log: given.map((team) => ({ team, word: 'море', count: 2, reveals: [] })) };
}

/** The same after `hints` hints that the two teams gave in turn, Blue first. */
function game(phase: GameView['phase'], turn: Team, hints: number): Wait {
  return after(
    Array.from({ length: hints }, (_, n) => TEAMS[n % 2]!),
    turn,
    phase,
  );
}

function pictures(waits: readonly Wait[]): string[] {
  return waits.map((wait) => `${wait.turn} ${nudgeOf(wait).picture} ${nudgeOf(wait).from}`);
}

describe('waitOf (D-52)', () => {
  it('is nothing while no game waits for a hint', () => {
    expect(waitOf(undefined)).toBeNull();
    expect(waitOf(game('guess', 'blue', 1))).toBeNull();
    expect(waitOf(game('over', 'orange', 4))).toBeNull();
  });

  it('stays the same for as long as one Hinter thinks about one hint', () => {
    const wait = waitOf(game('hint', 'blue', 2));
    expect(wait).not.toBeNull();
    // Another view of the same moment: a player came back, or a hint was held back.
    expect(waitOf(game('hint', 'blue', 2))).toBe(wait);
  });

  it('is another one for the next hint, of either team', () => {
    const first = waitOf(game('hint', 'blue', 0));
    expect(waitOf(game('hint', 'orange', 1))).not.toBe(first);
    expect(waitOf(game('hint', 'blue', 2))).not.toBe(first);
    // The time of a turn ran out with no hint given: the other team's Hinter thinks now.
    expect(waitOf(game('hint', 'orange', 0))).not.toBe(first);
  });
});

describe('nudgeOf (D-52)', () => {
  it('gives each Hinter the picture from the right first, and then the two in turn', () => {
    // Two Hinters who both think for long: the six waits of a game that Blue began.
    expect(
      pictures([0, 1, 2, 3, 4, 5].map((hints) => game('hint', TEAMS[hints % 2]!, hints))),
    ).toEqual([
      'blue table02 right',
      'orange table02 right',
      'blue table01 left',
      'orange table01 left',
      'blue table02 right',
      'orange table02 right',
    ]);
  });

  it('shows both pictures in turn to a Hinter who plays against bots, whichever team began', () => {
    // Only Blue's Hinter thinks for long. Blue began.
    expect(
      pictures([
        after([], 'blue'),
        after(['blue', 'orange'], 'blue'),
        after(['blue', 'orange', 'blue', 'orange'], 'blue'),
        after(['blue', 'orange', 'blue', 'orange', 'blue', 'orange'], 'blue'),
      ]),
    ).toEqual([
      'blue table02 right',
      'blue table01 left',
      'blue table02 right',
      'blue table01 left',
    ]);
    // The bots' team began.
    expect(
      pictures([
        after(['orange'], 'blue'),
        after(['orange', 'blue', 'orange'], 'blue'),
        after(['orange', 'blue', 'orange', 'blue', 'orange'], 'blue'),
      ]),
    ).toEqual(['blue table02 right', 'blue table01 left', 'blue table02 right']);
  });

  it('counts the hints given: a turn whose time ran out brings its Hinter the same picture again', () => {
    // Blue gave no hint in time, and then Orange gave one: Blue still thinks of its first hint.
    expect(nudgeOf(after([], 'blue'))).toBe(NUDGES[0]);
    expect(nudgeOf(after([], 'orange'))).toBe(NUDGES[0]);
    expect(nudgeOf(after(['orange'], 'blue'))).toBe(NUDGES[0]);
    expect(nudgeOf(after(['orange', 'blue'], 'orange'))).toBe(NUDGES[1]);
  });

  it('is the same on every screen of a room, whatever else that screen is shown', () => {
    const board = { ...game('hint', 'orange', 3), map: [null, null], suggestions: {} };
    const hinter = {
      ...game('hint', 'orange', 3),
      map: ['blue', 'trap'],
      suggestions: { 1: ['a'] },
    };
    expect(nudgeOf(board)).toBe(nudgeOf(hinter));
    expect(nudgeOf(board)).toBe(NUDGES[1]);
  });

  it('draws the two pictures as tall as each other, some 155 px on a phone, and sharp', () => {
    for (const nudge of NUDGES) {
      const [width, height] = nudge.pixels;
      expect(width).toBeGreaterThanOrEqual(nudge.width * 2);
      expect(Math.round((nudge.width * height) / width / 5)).toBe(31);
    }
  });
});

describe('voiceOf (D-52)', () => {
  it('says the first picture’s line in its three voices, one after another, and round again', () => {
    const [first] = NUDGES;
    expect([0, 1, 2, 3, 4, 5, 6].map((times) => voiceOf(first, times).sound)).toEqual([
      'ne_dumay_cartoon',
      'ne_dumay_woman',
      'ne_dumay_higher',
      'ne_dumay_cartoon',
      'ne_dumay_woman',
      'ne_dumay_higher',
      'ne_dumay_cartoon',
    ]);
  });

  it('says the second picture’s line in the same voice each time', () => {
    const [, second] = NUDGES;
    expect([0, 1, 2, 3].map((times) => voiceOf(second, times).sound)).toEqual([
      'vremya_higher',
      'vremya_higher',
      'vremya_higher',
      'vremya_higher',
    ]);
  });

  it('has each picture and each voice among the files of the site, the line as long as it says', () => {
    const folder = fileURLToPath(new URL('../../public/sound/', import.meta.url));
    for (const nudge of NUDGES) {
      expect(existsSync(`${folder}${nudge.picture}.webp`), nudge.picture).toBe(true);
      for (const voice of nudge.voices) {
        expect(existsSync(`${folder}${voice.sound}.mp3`), voice.sound).toBe(true);
        // The lines are mp3 at 64 kbit/s, as the game's other sounds are: 8 bytes a millisecond,
        // and some 70 ms of the file is not sound.
        const ms = statSync(`${folder}${voice.sound}.mp3`).size / 8;
        expect(Math.abs(ms - 70 - voice.lasts), voice.sound).toBeLessThan(50);
      }
    }
  });
});
