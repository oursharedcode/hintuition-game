// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { dealBoard, type Deal } from '../rules/board.ts';
import { checkHint, normalizeWord } from '../rules/hint.ts';
import { createRng, shuffle, type Rng } from '../rules/rng.ts';
import type { CardKind, Team } from '../rules/types.ts';
import { SIM_UNIT, type BotData } from './data.ts';
import { botData, wordsNear } from './fixture.ts';
import { formOfCard } from './forms.ts';
import { botHint, type BotHint, type HinterGame } from './hinter.ts';
import type { HinterLevel } from './levels.ts';

/** With these numbers a card is meant from 0.5, and must be 0.2 closer than any card to avoid. */
const LEVEL: HinterLevel = {
  kMax: 3,
  tau: 0.5,
  mTrap: 0.2,
  mOpponent: 0.2,
  mNeutral: 0.2,
  lambda: 1,
  mu: 0,
};

interface Scene {
  /** The cards and whose each one is. Blue gives the hint, unless `turn` says otherwise. */
  board: Record<string, CardKind>;
  /** The other words, the most common first, each with the cards it is close to. */
  words: Record<string, Record<string, number>>;
  level?: Partial<HinterLevel>;
  turn?: Team;
  phase?: HinterGame['phase'];
  /** Cards already found. */
  revealed?: string[];
  /** Hints already given in this game. */
  said?: string[];
  /** Cards of the board that the data does not have. */
  unknown?: string[];
  listed?: number;
  lang?: string;
}

function scene(s: Scene): { game: HinterGame; data: BotData } {
  const cards = Object.keys(s.board);
  const known = cards.filter((card) => !s.unknown?.includes(card));
  const near = { ...s.words };
  for (const card of known) near[card] ??= {};
  const data = botData({ ...wordsNear(near), cards: known, listed: s.listed, lang: s.lang });
  const map = Object.values(s.board);
  const game: HinterGame = {
    words: cards,
    map,
    revealed: cards.map((card, i) => (s.revealed?.includes(card) ? map[i]! : null)),
    turn: s.turn ?? 'blue',
    phase: s.phase ?? 'hint',
    log: (s.said ?? []).map((word) => ({ team: 'orange', word, count: 1, reveals: [] })),
  };
  return { game, data };
}

const told = (hint: BotHint | null, game: HinterGame): string =>
  hint
    ? `${hint.word} ${hint.count}: ${hint.intended.map((card) => game.words[card]).join(', ')}`
    : 'nothing';

/** What the bot says in a scene, as "word number: the cards it means". */
function say(s: Scene): string {
  const { game, data } = scene(s);
  return told(botHint(game, data, { ...LEVEL, ...s.level }), game);
}

const BOARD = {
  ocean: 'blue',
  boat: 'blue',
  cloud: 'orange',
  bread: 'neutral',
  field: 'trap',
} as const;

describe('botHint: the cards a word means', () => {
  it('says the word that goes with the most cards, and names them, the closest first', () => {
    const words = { sea: { ocean: 0.8, boat: 0.6 }, ship: { boat: 0.9 }, wave: { ocean: 0.7 } };
    expect(say({ board: BOARD, words })).toBe('sea 2: ocean, boat');
    expect(say({ board: BOARD, words: { sea: { ocean: 0.6, boat: 0.8 } } })).toBe(
      'sea 2: boat, ocean',
    );
  });

  it('gives hints for the team whose turn it is', () => {
    const words = { sea: { ocean: 0.8, boat: 0.6 }, sky: { cloud: 0.8 } };
    expect(say({ board: BOARD, words, turn: 'orange' })).toBe('sky 1: cloud');
  });

  it('means no card that is less close than τ', () => {
    const words = { sea: { ocean: 0.8, boat: 0.45 } };
    expect(say({ board: BOARD, words })).toBe('sea 1: ocean');
    expect(say({ board: BOARD, words, level: { tau: 0.4 } })).toBe('sea 2: ocean, boat');
  });

  it('means at most kMax cards, the closest ones', () => {
    const board = { ocean: 'blue', boat: 'blue', raft: 'blue', cloud: 'orange', field: 'trap' };
    const words = { water: { ocean: 0.55, boat: 0.6, raft: 0.58 } };
    const sayAt = (kMax: number) => say({ board: board as Scene['board'], words, level: { kMax } });
    expect(sayAt(4)).toBe('water 3: boat, raft, ocean');
    expect(sayAt(3)).toBe('water 3: boat, raft, ocean');
    expect(sayAt(2)).toBe('water 2: boat, raft');
    expect(sayAt(1)).toBe('water 1: boat');
  });

  it('names equally close cards in the order of the board', () => {
    const board = { ocean: 'blue', boat: 'blue', raft: 'blue', field: 'trap' } as const;
    const words = { water: { ocean: 0.55, boat: 0.55, raft: 0.6 } };
    expect(say({ board, words, level: { kMax: 2 } })).toBe('water 2: raft, ocean');
    expect(say({ board, words })).toBe('water 3: raft, ocean, boat');
  });

  it('does not mean a card that was found, and fears no card that was found', () => {
    expect(
      say({ board: BOARD, words: { sea: { ocean: 0.8, boat: 0.6 } }, revealed: ['ocean'] }),
    ).toBe('sea 1: boat');
    const words = { haze: { boat: 0.6, cloud: 0.7 }, wave: { boat: 0.55 } };
    expect(say({ board: BOARD, words })).toBe('wave 1: boat');
    expect(say({ board: BOARD, words, revealed: ['cloud'] })).toBe('haze 1: boat');
  });
});

describe('botHint: the cards to keep away from', () => {
  it('does not mean a card that is no closer than the trap and its margin', () => {
    const words = { sea: { ocean: 0.7, boat: 0.55, field: 0.45 }, ship: { boat: 0.9 } };
    // sea: the trap at 0.45 and the margin of 0.2 leave ocean only, and ship is closer to its card.
    expect(say({ board: BOARD, words })).toBe('ship 1: boat');
    expect(say({ board: BOARD, words, level: { mTrap: 0 } })).toBe('sea 2: ocean, boat');
  });

  it('keeps each kind of card at its own distance', () => {
    const words = {
      haze: { ocean: 0.6, cloud: 0.4 },
      crust: { ocean: 0.6, bread: 0.4 },
      mud: { ocean: 0.6, field: 0.4 },
    };
    const sayWith = (level: Partial<HinterLevel>) => say({ board: BOARD, words, level });
    const low = { mTrap: 0.05, mOpponent: 0.05, mNeutral: 0.05 };
    // Each time, two of the three words are too close to a kind of card with a wide margin.
    expect(sayWith({ ...low, mOpponent: 0.3, mNeutral: 0.3 })).toBe('mud 1: ocean');
    expect(sayWith({ ...low, mOpponent: 0.3, mTrap: 0.3 })).toBe('crust 1: ocean');
    expect(sayWith({ ...low, mNeutral: 0.3, mTrap: 0.3 })).toBe('haze 1: ocean');
  });

  it('wants a meant card to be closer than the danger, not as close', () => {
    const words = { haze: { ocean: 0.6, cloud: 0.6 }, wave: { ocean: 0.55 } };
    // By these numbers the more common word wins, if it means a card at all: haze does not.
    const level = { mTrap: 0, mOpponent: 0, mNeutral: 0, lambda: 0, mu: 1 };
    expect(say({ board: BOARD, words, level })).toBe('wave 1: ocean');
    expect(
      say({ board: BOARD, words: { ...words, haze: { ocean: 0.6, cloud: 0.58 } }, level }),
    ).toBe('haze 1: ocean');
  });

  it('takes a card to avoid that does not list the word to be as close as its floor', () => {
    const board = { ocean: 'blue', cloud: 'orange', bread: 'neutral', field: 'trap' } as const;
    // The trap lists itself, grass and farm. Nothing is known of sea, so it may be as close as farm.
    const words = {
      sea: { ocean: 0.7 },
      wave: { ocean: 0.95 },
      grass: { field: 0.7 },
      farm: { field: 0.6 },
    };
    const level = { lambda: 0, mu: 1 };
    expect(say({ board, words, level, listed: 3 })).toBe('wave 1: ocean');
    // With whole lists sea is known to be far from the trap, and it is the more common word.
    expect(say({ board, words, level })).toBe('sea 1: ocean');
  });

  it('does not mean a card of its own that does not list the word, whatever its floor', () => {
    const board = { ocean: 'blue', boat: 'blue', field: 'trap' } as const;
    // boat lists itself and ship, so its floor is 0.9: no reason to think that sea is close to it.
    const words = { sea: { ocean: 0.8 }, ship: { boat: 0.9 } };
    expect(say({ board, words, level: { lambda: 0, mu: 1 }, listed: 2 })).toBe('sea 1: ocean');
  });

  it('fears nothing on a board with no other card', () => {
    expect(say({ board: { ocean: 'blue' }, words: { sea: { ocean: 0.6 } } })).toBe('sea 1: ocean');
  });
});

describe('botHint: the choice between words', () => {
  it('prefers one card more to a safer hint, and λ says by how much', () => {
    const words = { sea: { ocean: 0.6, boat: 0.55 }, ship: { boat: 0.9 } };
    expect(say({ board: BOARD, words })).toBe('sea 2: ocean, boat');
    expect(say({ board: BOARD, words, level: { lambda: 4 } })).toBe('ship 1: boat');
  });

  it('prefers a common word when μ says so', () => {
    const words = { plain: { ocean: 0.7 }, rare: { ocean: 0.72 } };
    expect(say({ board: BOARD, words })).toBe('rare 1: ocean');
    expect(say({ board: BOARD, words, level: { mu: 0.5 } })).toBe('plain 1: ocean');
  });

  it('says the more common of two equally good words', () => {
    const words = { first: { ocean: 0.7 }, second: { ocean: 0.7 } };
    expect(say({ board: BOARD, words })).toBe('first 1: ocean');
    // Also when the less common word is met first: wave is in the list of the first card.
    expect(say({ board: BOARD, words: { ship: { boat: 0.7 }, wave: { ocean: 0.7 } } })).toBe(
      'ship 1: boat',
    );
  });

  it('with no word close enough, says one card: the word furthest from the danger', () => {
    const words = { sea: { ocean: 0.4, field: 0.3 }, wave: { ocean: 0.3 } };
    expect(say({ board: BOARD, words })).toBe('wave 1: ocean');
    expect(say({ board: BOARD, words: { wave: { ocean: 0.3, boat: 0.4 } } })).toBe('wave 1: boat');
  });

  it('does so too when the rules forbid every word that is close enough', () => {
    const words = { oceans: { ocean: 0.9 }, wave: { ocean: 0.3 } };
    expect(say({ board: BOARD, words })).toBe('wave 1: ocean');
  });
});

describe('botHint: the rules about the word', () => {
  // In each row the first word is much the closest to the card, and the bot must not say it.
  it.each([
    ['holds a hidden card', 'sun', 'sunny'],
    ['is inside a hidden card', 'rainbow', 'rain'],
    ['starts as a hidden card does, for five letters', 'planet', 'planes'],
    ['is the plural of a hidden card', 'fairy', 'fairies'],
    ['is another plural of a hidden card', 'knife', 'knives'],
    ['is the singular of a hidden card', 'wolves', 'wolf'],
    ['is another form of a hidden card', 'dance', 'dancing'],
  ])('never says a word that %s', (_, card, word) => {
    const board = { [card]: 'blue', field: 'trap' } as const;
    const words = { [word]: { [card]: 0.9 }, glow: { [card]: 0.6 } };
    expect(say({ board, words })).toBe(`glow 1: ${card}`);
  });

  it('may start as a hidden card does for four letters', () => {
    const words = { plane: { plant: 0.9 }, glow: { plant: 0.6 } };
    expect(say({ board: { plant: 'blue', field: 'trap' }, words })).toBe('plane 1: plant');
  });

  it('looks at every hidden card, and at no card that was found', () => {
    const board = { ocean: 'blue', planet: 'orange', dance: 'neutral', field: 'trap' } as const;
    const words = { planes: { ocean: 0.9 }, dancing: { ocean: 0.8 }, glow: { ocean: 0.6 } };
    expect(say({ board, words })).toBe('glow 1: ocean');
    expect(say({ board, words, revealed: ['planet'] })).toBe('planes 1: ocean');
    expect(say({ board, words, revealed: ['dance'] })).toBe('dancing 1: ocean');
  });

  it('never says the word of a hidden card, and may say it once the card is found', () => {
    const board = { ocean: 'blue', sea: 'orange', field: 'trap' } as const;
    const words = { sea: { ocean: 0.8 }, wave: { ocean: 0.6 } };
    expect(say({ board, words })).toBe('wave 1: ocean');
    expect(say({ board, words, revealed: ['sea'] })).toBe('sea 1: ocean');
  });

  it('never says a hint of this game again, whoever gave it and however it was typed', () => {
    const words = { sea: { ocean: 0.8 }, wave: { ocean: 0.6 }, ship: { boat: 0.55 } };
    expect(say({ board: BOARD, words })).toBe('sea 1: ocean');
    expect(say({ board: BOARD, words, said: ['Sea'] })).toBe('wave 1: ocean');
    expect(say({ board: BOARD, words, said: ['SEA', 'wave'] })).toBe('ship 1: boat');
  });

  it('counts two characters as the same start in Japanese', () => {
    const board = { やまみち: 'blue', はたけ: 'trap' } as const;
    const words = { やまかわ: { やまみち: 0.9 }, そら: { やまみち: 0.6 } };
    expect(say({ board, words, lang: 'ja' })).toBe('そら 1: やまみち');
    expect(say({ board, words, lang: 'en' })).toBe('やまかわ 1: やまみち');
  });
});

describe('botHint: when there is nothing to say', () => {
  const words = { sea: { ocean: 0.8 } };

  it('gives no hint when it is not time for one', () => {
    expect(say({ board: BOARD, words, phase: 'guess' })).toBe('nothing');
    expect(say({ board: BOARD, words, phase: 'over' })).toBe('nothing');
  });

  it('gives no hint when the rules forbid every word it has', () => {
    const board = { ocean: 'blue', field: 'trap' } as const;
    expect(say({ board, words: { oceans: { ocean: 0.9 } } })).toBe('nothing');
    expect(say({ board, words, said: ['sea'] })).toBe('nothing');
  });

  it('plays on when the data does not have a card', () => {
    const board = { ocean: 'blue', zeppelin: 'blue', quark: 'trap', field: 'orange' } as const;
    expect(say({ board, words, unknown: ['zeppelin', 'quark'] })).toBe('sea 1: ocean');
    expect(say({ board, words: {}, unknown: ['ocean', 'zeppelin'] })).toBe('nothing');
  });

  it('holds a card that the data does not have to the rules about words all the same', () => {
    const board = { ocean: 'blue', seaside: 'orange', field: 'trap' } as const;
    const all = { ...words, wave: { ocean: 0.6 } };
    expect(say({ board, words: all, unknown: ['seaside'] })).toBe('wave 1: ocean');
  });
});

describe('botHint: the same answer with less work', () => {
  it('leaves the game as it was, and gives the same hint when asked again', () => {
    const { game, data } = scene({
      board: BOARD,
      words: { sea: { ocean: 0.8, boat: 0.6 } },
      said: ['wave'],
    });
    const before = JSON.parse(JSON.stringify(game));
    const hint = botHint(game, data, LEVEL);
    expect(game).toEqual(before);
    expect(botHint(game, data, LEVEL)).toEqual(hint);
  });

  /** BOTS §3 as it is written, step by step: slow, and plainly right. */
  function plainHint(
    game: HinterGame,
    data: BotData,
    level: HinterLevel,
  ): { hint: BotHint | null; step: 5 | 6 | null } {
    const K = data.listed;
    const hidden = game.words
      .map((word, card) => ({ word, card, kind: game.map[card]!, row: data.rows.get(word) }))
      .filter((c) => game.revealed[c.card] === null);
    const known = hidden.filter((c): c is typeof c & { row: number } => c.row !== undefined);
    const own = known.filter((c) => c.kind === game.turn);
    const others = known.filter((c) => c.kind !== game.turn);
    const ids = (row: number) => [...data.closeIds.subarray(row * K, (row + 1) * K)];
    const sims = (row: number) => [...data.closeSims.subarray(row * K, (row + 1) * K)];
    const margin = (kind: CardKind) =>
      SIM_UNIT *
      (kind === 'trap' ? level.mTrap : kind === 'neutral' ? level.mNeutral : level.mOpponent);

    // Step 1: the words close to the team's cards, without those the rules forbid.
    const start = (word: string) => [...normalizeWord(word)].slice(0, 5).join('');
    const cardStarts = hidden.map((c) => start(c.word));
    const isForm = formOfCard(
      data,
      hidden.map((c) => c.word),
    );
    const said = game.log.map((entry) => normalizeWord(entry.word));
    const candidates = [...new Set(own.flatMap((c) => ids(c.row)))].filter((id) => {
      const word = data.words[id]!;
      return (
        checkHint(word, game, data.lang).ok &&
        !(start(word).length === 5 && cardStarts.includes(start(word))) &&
        !isForm(word) &&
        !said.includes(normalizeWord(word))
      );
    });

    // Step 2: the exact value from the card's list. Past the list a card to avoid has its floor,
    // and a card of the team's own is not meant.
    const listedSim = (id: number, row: number): number | null => {
      const at = ids(row).indexOf(id);
      return at < 0 ? null : sims(row)[at]!;
    };
    const judged = candidates.map((id) => {
      // Step 3.
      const danger = Math.max(
        -SIM_UNIT,
        ...others.map((c) => (listedSim(id, c.row) ?? sims(c.row)[K - 1]!) + margin(c.kind)),
      );
      // Step 4.
      const targets = own
        .map((c) => ({ card: c.card, sim: listedSim(id, c.row) }))
        .filter((t): t is { card: number; sim: number } => t.sim !== null)
        .sort((a, b) => b.sim - a.sim);
      let k = 0;
      for (let n = 1; n <= Math.min(level.kMax, targets.length); n++) {
        if (targets[n - 1]!.sim >= level.tau * SIM_UNIT && targets[n - 1]!.sim > danger) k = n;
      }
      // Step 5.
      const common = 1 - id / data.words.length;
      const score =
        k === 0
          ? null
          : k + (level.lambda * (targets[k - 1]!.sim - danger)) / SIM_UNIT + level.mu * common;
      return { id, targets, k, score, margin: targets[0]!.sim - danger };
    });
    const hintOf = (best: (typeof judged)[number], k: number) => ({
      word: data.words[best.id]!,
      count: k,
      intended: best.targets.slice(0, k).map((t) => t.card),
    });
    const scored = judged
      .filter((j): j is typeof j & { score: number } => j.score !== null)
      .sort((a, b) => b.score - a.score || a.id - b.id);
    if (scored.length > 0) return { hint: hintOf(scored[0]!, scored[0]!.k), step: 5 };
    // Step 6.
    const widest = [...judged].sort((a, b) => b.margin - a.margin || a.id - b.id);
    if (widest.length > 0) return { hint: hintOf(widest[0]!, 1), step: 6 };
    return { hint: null, step: null };
  }

  /** A made-up language of words that are often inside one another, or one another's plurals. */
  function randomData(rng: Rng): { data: BotData; cards: string[]; words: string[] } {
    const syllables = ['ba', 'ko', 'ri', 'ta', 'ne', 'su', 'mo', 'li'];
    const made = new Set<string>();
    while (made.size < 70) {
      let word = '';
      for (let n = 2 + Math.floor(rng() * 3); n > 0; n--) {
        word += syllables[Math.floor(rng() * syllables.length)];
      }
      made.add(rng() < 0.2 ? `${word}s` : word);
    }
    const words = [...made];
    const mixed = shuffle(words, rng);
    const cards = mixed.slice(0, 30);
    const data = botData({
      words,
      vectors: words.map(() => Array.from({ length: 6 }, () => rng() * 2 - 1)),
      cards,
      unsaid: mixed.slice(30, 38),
      listed: 20,
    });
    return { data, cards, words };
  }

  // The plain way asks the rules about every word, and that takes seconds.
  it('gives the hint that BOTS §3 describes, on 120 random boards', { timeout: 60_000 }, () => {
    const rng = createRng(74);
    const seen = { several: 0, one: 0, step6: 0, nothing: 0 };
    for (let world = 0; world < 8; world++) {
      const { data, cards, words } = randomData(rng);
      for (let round = 0; round < 15; round++) {
        const deal: Deal = { board: rng() < 0.5 ? '4x5' : '5x5', themes: [], difficulty: 'normal' };
        const { board } = dealBoard(deal, { words: cards, themes: {} }, [], rng);
        const game: HinterGame = {
          words: board.words,
          map: board.map,
          revealed: board.map.map((kind) => (kind !== 'trap' && rng() < 0.3 ? kind : null)),
          turn: rng() < 0.5 ? 'blue' : 'orange',
          phase: 'hint',
          log: Array.from({ length: Math.floor(rng() * 6) }, () => ({
            team: 'blue' as const,
            word: words[Math.floor(rng() * words.length)]!,
            count: 1,
            reveals: [],
          })),
        };
        // Bold levels, careful ones, and now and then one for which no card is close enough.
        const margin = () => (rng() < 0.5 ? 0.05 : 0.3) * rng();
        const level: HinterLevel = {
          kMax: 1 + Math.floor(rng() * 4),
          tau: [0.3 * rng(), 0.3 + 0.5 * rng(), 2][Math.floor(rng() * 2.2)]!,
          mTrap: margin(),
          mOpponent: margin(),
          mNeutral: margin(),
          lambda: rng() * 2,
          mu: rng(),
        };
        const plain = plainHint(game, data, level);
        expect(told(botHint(game, data, level), game)).toBe(told(plain.hint, game));
        if (plain.step === 6) seen.step6++;
        else if (!plain.hint) seen.nothing++;
        else if (plain.hint.count > 1) seen.several++;
        else seen.one++;
      }
    }
    // The boards must have tried every way to an answer, or the test says little.
    expect(seen.several).toBeGreaterThan(20);
    expect(seen.one).toBeGreaterThan(20);
    expect(seen.step6).toBeGreaterThan(8);
  });
});
