// SPDX-License-Identifier: AGPL-3.0-only
//
// The simulator (BOTS §6): whole games of bot against bot, by the shared rules and the shipped
// word data, and what they add up to. A game comes from its seed and number alone, so a run can
// be repeated. The Guesser is given only what a person's screen would show it.

import { readdirSync, readFileSync } from 'node:fs';
import {
  applyAction,
  botGuess,
  botHint,
  createRng,
  dealBoard,
  LEVELS,
  loadBotData,
  seenByGuesser,
  similarity,
  startGame,
  THEMES,
  type BoardSize,
  type BotData,
  type CardKind,
  type Deal,
  type Game,
  type GuesserLevel,
  type HinterLevel,
  type Level,
  type Team,
  type Theme,
  type WordList,
} from '@hintuition/shared';
import { WORD_LISTS } from '../../../apps/worker/src/words/index.ts';

export type SimLang = keyof typeof WORD_LISTS;

const DATA = new URL('../../../apps/worker/assets/bot/', import.meta.url);
const TIMERS = { hintSec: 0, guessSec: 0 } as const;
/** A game has at most 25 cards and every turn opens one. */
const MAX_TURNS = 60;

/** The quality gate (HN-BOT-9). Easy has none. */
export const GATE: Partial<Record<Level, { trapRate: number; hintSize: number }>> = {
  normal: { trapRate: 0.06, hintSize: 1.6 },
  hard: { trapRate: 0.03, hintSize: 2 },
};

/** The languages that have bot data. */
export const botLangs = (): SimLang[] =>
  readdirSync(DATA, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name as SimLang);

export function readBotData(lang: SimLang): BotData {
  const read = (name: string) => readFileSync(new URL(`${lang}/${name}`, DATA));
  const buffer = (name: string) => new Uint8Array(read(name)).buffer;
  return loadBotData({
    manifest: JSON.parse(read('manifest.json').toString()),
    vocab: read('vocab.txt').toString(),
    vectors: buffer('vectors.i8'),
    neighbours: buffer('neighbours.bin'),
  });
}

export interface Side {
  hinter: HinterLevel;
  guesser: GuesserLevel;
}

export interface SimOptions {
  lang: SimLang;
  data: BotData;
  /** How each team plays. */
  sides: Record<Team, Side>;
  board: BoardSize;
  /** Two themes to deal from, `random` for two that change from game to game, or none. */
  themes: readonly Theme[] | 'random';
  difficulty: Level;
  games: number;
  seed: number;
  /** How many hints to keep for a person to read. */
  samples: number;
}

export const sidesAt = (level: Level, other: Level = level): Record<Team, Side> => ({
  blue: LEVELS[level],
  orange: LEVELS[other],
});

/** A hint as it was given, with what the Hinter could see and what the Guesser then did. */
export interface Sample {
  own: string[];
  other: string[];
  neutral: string[];
  trap: string[];
  word: string;
  count: number;
  meant: string[];
  opened: { word: string; kind: CardKind }[];
}

export interface SimResult {
  games: number;
  /** Games won by the team that started. */
  startingWins: number;
  wins: Record<Team, number>;
  /** Games that a bot ended by opening the trap. */
  traps: number;
  turns: number;
  /** The numbers of all the hints, added up. */
  hintSizes: number;
  /** Turns in which the Guesser opened its own cards, added up. */
  found: number;
  /** The similarities of the cards that the hints meant, added up: how clear the hints are. */
  closeness: number;
  samples: Sample[];
}

export function simulate(options: SimOptions): SimResult {
  const { lang, data, sides, games, seed } = options;
  const list: WordList = WORD_LISTS[lang];
  const result: SimResult = {
    games,
    startingWins: 0,
    wins: { blue: 0, orange: 0 },
    traps: 0,
    turns: 0,
    hintSizes: 0,
    found: 0,
    closeness: 0,
    samples: [],
  };
  // Which hints are kept: each has the same chance, whatever game it is in.
  const keep = createRng(seed);
  let hints = 0;

  for (let n = 0; n < games; n++) {
    const rng = createRng(Math.imul(seed, 100_003) + n);
    const themes =
      options.themes === 'random'
        ? [THEMES[n % THEMES.length]!, THEMES[(n + 1 + (n % (THEMES.length - 1))) % THEMES.length]!]
        : [...options.themes];
    const deal: Deal = {
      board: options.board,
      themes: themes as Deal['themes'],
      difficulty: options.difficulty,
    };
    const { board } = dealBoard(deal, list, [], rng);
    let game: Game = startGame(board, 0, TIMERS);
    const play = (action: Parameters<typeof applyAction>[1]) => {
      const next = applyAction(game, action, 0, TIMERS);
      if (!next.ok) throw new Error(`game ${n}: ${action.t} was refused: ${next.error}`);
      game = next.game;
    };

    for (let turns = 0; game.phase !== 'over'; turns++) {
      if (turns >= MAX_TURNS) throw new Error(`game ${n} does not end`);
      const team = game.turn;
      const hint = botHint(game, data, sides[team].hinter);
      if (!hint) throw new Error(`game ${n}: no hint`);
      const before = game;
      play({ t: 'hint', word: hint.word, count: hint.count, seatId: `${team}-hinter-1` });
      const opened: number[] = [];
      while (game.phase === 'guess' && game.turn === team) {
        const guess = botGuess(seenByGuesser(game), data, sides[team].guesser);
        if (!guess) throw new Error(`game ${n}: no guess`);
        if (guess.t === 'reveal') opened.push(guess.card);
        play(guess);
      }

      result.turns++;
      result.hintSizes += hint.count;
      result.found += opened.filter((card) => before.map[card] === team).length;
      if (opened.some((card) => before.map[card] === 'trap')) result.traps++;
      const id = data.ids.get(hint.word)!;
      for (const card of hint.intended) {
        const word = data.ids.get(before.words[card]!)!;
        result.closeness += similarity(data, id, word);
      }

      const at = hints < options.samples ? hints : Math.floor(keep() * (hints + 1));
      hints++;
      if (at < options.samples) result.samples[at] = sampleOf(before, hint, opened);
    }
    const winner = game.winner!;
    result.wins[winner]++;
    if (winner === board.starting) result.startingWins++;
  }
  return result;
}

function sampleOf(
  game: Game,
  hint: { word: string; count: number; intended: number[] },
  opened: number[],
): Sample {
  const hidden = (is: (kind: CardKind) => boolean) =>
    game.words.filter((_, card) => game.revealed[card] === null && is(game.map[card]!));
  const otherTeam: Team = game.turn === 'blue' ? 'orange' : 'blue';
  return {
    own: hidden((kind) => kind === game.turn),
    other: hidden((kind) => kind === otherTeam),
    neutral: hidden((kind) => kind === 'neutral'),
    trap: hidden((kind) => kind === 'trap'),
    word: hint.word,
    count: hint.count,
    meant: hint.intended.map((card) => game.words[card]!),
    opened: opened.map((card) => ({ word: game.words[card]!, kind: game.map[card]! })),
  };
}

export const averages = (result: SimResult) => ({
  startingWinRate: result.startingWins / result.games,
  trapRate: result.traps / result.games,
  hintSize: result.hintSizes / result.turns,
  foundPerTurn: result.found / result.turns,
  turnsPerGame: result.turns / result.games,
  closeness: result.closeness / result.hintSizes,
});

/** Whether a run passes the gate of its level; true for a level without one. */
export function passes(level: Level, result: SimResult): boolean {
  const gate = GATE[level];
  const { trapRate, hintSize } = averages(result);
  return !gate || (trapRate < gate.trapRate && hintSize >= gate.hintSize);
}

export function formatSample(sample: Sample, number: number): string {
  const opened = sample.opened.map((card) => `${card.word} (${card.kind})`).join(', ');
  return [
    `${number}. ${sample.word.toUpperCase()} ${sample.count}: meant ${sample.meant.join(', ')}`,
    `   to find: ${sample.own.join(', ')}`,
    `   other team: ${sample.other.join(', ')}`,
    `   neutral: ${sample.neutral.join(', ')}`,
    `   trap: ${sample.trap.join(', ')}`,
    `   the bot guesser opened: ${opened}`,
  ].join('\n');
}
