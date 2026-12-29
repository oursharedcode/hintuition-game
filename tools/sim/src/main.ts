// SPDX-License-Identifier: AGPL-3.0-only
//
// `npm run bot:sim -- --lang en --level normal --games 1000 --board 4x5 --seed 1` (BOTS §6).
// More: `--themes random` or `--themes animals,food`, `--difficulty easy|normal|hard`,
// `--vs <level>` to play Blue at `--level` against Orange at another, and `--samples 30`.

import { parseArgs } from 'node:util';
import { THEMES, type BoardSize, type Level, type Theme } from '@hintuition/shared';
import {
  averages,
  botLangs,
  formatSample,
  GATE,
  passes,
  readBotData,
  sidesAt,
  simulate,
  type SimLang,
} from './sim.ts';

const { values } = parseArgs({
  options: {
    lang: { type: 'string', default: 'en' },
    level: { type: 'string', default: 'normal' },
    vs: { type: 'string' },
    games: { type: 'string', default: '1000' },
    board: { type: 'string', default: '4x5' },
    themes: { type: 'string' },
    difficulty: { type: 'string', default: 'normal' },
    seed: { type: 'string', default: '1' },
    samples: { type: 'string', default: '0' },
  },
});

function oneOf<T extends string>(name: string, value: string, allowed: readonly T[]): T {
  if ((allowed as readonly string[]).includes(value)) return value as T;
  throw new Error(`--${name} is one of ${allowed.join(', ')}, not "${value}"`);
}
function whole(name: string, value: string, least: number): number {
  const number = Number(value);
  if (Number.isInteger(number) && number >= least) return number;
  throw new Error(`--${name} is a whole number from ${least}, not "${value}"`);
}

const LEVEL_NAMES: readonly Level[] = ['easy', 'normal', 'hard'];
const lang: SimLang = oneOf('lang', values.lang, botLangs());
const level = oneOf('level', values.level, LEVEL_NAMES);
const vs = values.vs === undefined ? level : oneOf('vs', values.vs, LEVEL_NAMES);
const board = oneOf<BoardSize>('board', values.board, ['4x5', '5x5']);
const difficulty = oneOf('difficulty', values.difficulty, LEVEL_NAMES);
const themes =
  values.themes === undefined
    ? []
    : values.themes === 'random'
      ? 'random'
      : values.themes.split(',').map((theme) => oneOf<Theme>('themes', theme, THEMES));
if (Array.isArray(themes) && themes.length !== 0 && themes.length !== 2) {
  throw new Error('--themes is two themes, or "random"');
}

const result = simulate({
  lang,
  data: readBotData(lang),
  sides: sidesAt(level, vs),
  board,
  themes,
  difficulty,
  games: whole('games', values.games, 1),
  seed: whole('seed', values.seed, 0),
  samples: whole('samples', values.samples, 0),
});

const stats = averages(result);
const percent = (share: number) => `${(100 * share).toFixed(1)} %`;
const lines = [
  `${lang}, ${level}${vs === level ? '' : ` (blue) against ${vs} (orange)`}, ${board}` +
    `, themes ${values.themes ?? 'all words'}, difficulty ${difficulty}` +
    `, ${result.games} games, seed ${values.seed}`,
  `starting side wins    ${percent(stats.startingWinRate)}`,
  `blue / orange wins    ${result.wins.blue} / ${result.wins.orange}`,
  `trap rate             ${percent(stats.trapRate)}`,
  `average hint size     ${stats.hintSize.toFixed(2)}`,
  `cards found per turn  ${stats.foundPerTurn.toFixed(2)}`,
  `turns per game        ${stats.turnsPerGame.toFixed(1)}`,
  `closeness of meant    ${stats.closeness.toFixed(3)}`,
];
// Only the ordinary boards have to pass (BOTS §6). The others are for reading.
const ordinary = themes.length === 0 && difficulty === 'normal';
const gate = vs === level && ordinary ? GATE[level] : undefined;
if (gate) {
  lines.push(
    `gate (trap < ${percent(gate.trapRate)}, size >= ${gate.hintSize})  ` +
      (passes(level, result) ? 'PASS' : 'FAIL'),
  );
  if (!passes(level, result)) process.exitCode = 1;
}
if (result.samples.length > 0) {
  lines.push('', ...result.samples.map((sample, i) => formatSample(sample, i + 1)));
}
console.log(lines.join('\n'));
