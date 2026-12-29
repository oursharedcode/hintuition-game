// SPDX-License-Identifier: AGPL-3.0-only
//
// The smoke test of the quality gate (BOTS §6): 200 games for each language, gated level and size
// of board. The full 1,000 games are `npm run bot:sim`, before each release.

import { BOT_LANGS } from '@hintuition/shared';
import { describe, expect, it } from 'vitest';
import { averages, botLangs, passes, readBotData, sidesAt, simulate } from './sim.ts';

it('covers every language in which a room can have bots (HN-I18N-4), and those alone', () => {
  expect([...BOT_LANGS].sort()).toEqual(botLangs().sort());
});

describe.each(botLangs())('the simulator in %s', (lang) => {
  const data = readBotData(lang);
  const all = { lang, data, themes: [], difficulty: 'normal', seed: 1, samples: 0 } as const;

  it.each([
    ['normal', '4x5'],
    ['normal', '5x5'],
    ['hard', '4x5'],
    ['hard', '5x5'],
  ] as const)('passes the gate on %s, %s', { timeout: 60_000 }, (level, board) => {
    const result = simulate({ ...all, sides: sidesAt(level), board, games: 200 });
    expect(passes(level, result), JSON.stringify(averages(result))).toBe(true);
  });

  it('gives the same games for the same seed, and others for another', () => {
    const run = (seed: number) =>
      simulate({ ...all, sides: sidesAt('easy'), board: '4x5', games: 5, seed, samples: 10 });
    expect(run(3)).toEqual(run(3));
    expect(run(3).samples).not.toEqual(run(4).samples);
    expect(run(3).samples).toHaveLength(10);
  });

  it('fails a level whose hints are too small, or that opens the trap too often', () => {
    const result = simulate({ ...all, sides: sidesAt('normal'), board: '4x5', games: 5 });
    expect(passes('normal', { ...result, hintSizes: result.turns })).toBe(false);
    expect(passes('normal', { ...result, traps: result.games })).toBe(false);
  });
});
