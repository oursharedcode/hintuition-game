// SPDX-License-Identifier: AGPL-3.0-only
//
// The bots on the real word data (T-6.3): whole games of bot against bot, at every level, in
// which every hint and every guess is one that the rules allow. How well they play is another
// question, for the simulator (T-6.4).

import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  applyAction,
  botGuess,
  botHint,
  checkHint,
  createRng,
  dealBoard,
  findWord,
  formOfCard,
  LEVELS,
  loadBotData,
  normalizeWord,
  seenByGuesser,
  startGame,
  THEMES,
  type Deal,
  type Level,
} from '@hintuition/shared';
import { WORD_LISTS } from '../../../apps/worker/src/words/index.ts';

const DATA = new URL('../../../apps/worker/assets/bot/', import.meta.url);
const LANGS = readdirSync(DATA, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name as keyof typeof WORD_LISTS);
const TIMERS = { hintSec: 0, guessSec: 0 } as const;
const GAMES = 40;

// What a person may type, and what a bot must not take for a word it knows.
const TYPED: Partial<Record<keyof typeof WORD_LISTS, { known: string[]; unknown: string[] }>> = {
  en: {
    known: ['Egypt', 'PYRAMID', 'planets', "planet's", 'café', 'e-mail', 'html', 'Mozart'],
    unknown: ['interstellar', 'russian', 'qwertyuiop', ''],
  },
  // A form of a word that is kept, Ё for Е, a name, the word of a country. Not a people.
  ru: {
    known: ['Египет', 'ПИРАМИДА', 'кошки', 'Ёжик', 'ёлка', 'Нью-Йорк', 'французский', 'Моцарт'],
    unknown: ['интерстеллар', 'немец', 'пирамидка', 'йцукенг', ''],
  },
};

// For a card: forms of its word, or of what it starts or ends with, which a bot never says. Then
// words that are close to the card or look like it, and are fair hints all the same.
const FORMS: Partial<Record<keyof typeof WORD_LISTS, { refused: string; fair: string }>> = {
  en: {
    refused:
      'singer/singing singer/sang eyebrow/brows skateboard/skating popcorn/popping smoke/smoky ' +
      'cube/cubic bride/bridal shelf/shelving waiter/waitress jellyfish/fishery piano/pianist ' +
      'pirate/piracy circle/circular mouse/mice goose/geese tooth/teeth dice/die driver/drove ' +
      'waterfall/fell rose/rising lighthouse/lit flower/floral galaxy/galactic',
    fair: 'singer/song moon/lunar tooth/dental pearl/earrings stomach/aches',
  },
  // Russian tells a word made from the card by what is left of both (T-7.3).
  ru: {
    refused:
      'кошка/кошачий птица/птичка заяц/зайчик лев/львица солнце/солнышко цветок/цветущий ' +
      'ветка/ветвь дерево/древо ворота/врата водопад/подводный водопад/снегопад ' +
      'самолет/вертолет самолет/самокат письмо/писать больница/болезнь подарок/благодарность ' +
      'сердце/милосердие мороженое/мороз учитель/ученик горчица/горький песок/песчаный ' +
      'молоко/молочный белка/белок облако/облачно небо/небесный пустыня/пустота свеча/свет ' +
      'ремень/ремешок тюрьма/тюремный чернила/черный царевич/царь краска/покрасить ' +
      'виноград/вино аквариум/аквапарк автобус/автомобиль мотоцикл/мотор микрофон/диктофон ' +
      'медсестра/медик кольцо/колечко палец/пальчик змея/змей чайник/чай варенье/варить ' +
      'холодильник/прохладный аэропорт/порт гора/горнолыжный крыша/крытый свеча/светлый ' +
      'поезд/поехать письмо/опись краска/крашеный замок/замыкание полотенце/полотно ' +
      'сантехник/санузел священник/святилище труба/патрубок',
    fair:
      'паук/паутина гора/город комар/насекомое кольцо/колесо каша/чашка корона/корова ' +
      'серебро/серый завод/вода водитель/вода бабочка/бабушка ветка/ветер монастырь/монах ' +
      'горчица/гора пончик/пони белка/белый банка/баня потолок/толк подушка/дух палец/палочка ' +
      'радио/радость статуя/статья телефон/тело кость/костер закат/каток бутылка/бутерброд ' +
      'краска/красный автобус/автор лев/королева музей/музыка крыша/крыло полка/полотно',
  },
};

describe.each(LANGS)('the bots in %s', (lang) => {
  const read = (name: string) => readFileSync(new URL(`${lang}/${name}`, DATA));
  const buffer = (name: string) => new Uint8Array(read(name)).buffer;
  const data = loadBotData({
    manifest: JSON.parse(read('manifest.json').toString()),
    vocab: read('vocab.txt').toString(),
    vectors: buffer('vectors.i8'),
    neighbours: buffer('neighbours.bin'),
  });
  const unsaid = new Set(read('unsaid.txt').toString().trimEnd().split('\n'));
  const start = (word: string) => [...normalizeWord(word)].slice(0, 5).join('');

  it.each(['easy', 'normal', 'hard'] as Level[])('play whole games by the rules on %s', (level) => {
    const { hinter, guesser } = LEVELS[level];
    for (let seed = 1; seed <= GAMES; seed++) {
      // Both sizes of board, the three ways to deal it, and a board of two themes now and then.
      const rng = createRng(seed);
      const deal: Deal = {
        board: seed % 2 ? '4x5' : '5x5',
        themes:
          seed % 5 ? [] : [THEMES[seed % THEMES.length]!, THEMES[(seed + 3) % THEMES.length]!],
        difficulty: (['easy', 'normal', 'hard'] as const)[seed % 3]!,
      };
      let game = startGame(dealBoard(deal, WORD_LISTS[lang], [], rng).board, 0, TIMERS);
      const said = new Set<string>();
      const play = (action: Parameters<typeof applyAction>[1]) => {
        const result = applyAction(game, action, 0, TIMERS);
        if (!result.ok) throw new Error(`game ${seed}: ${action.t} was refused: ${result.error}`);
        game = result.game;
      };

      for (let turns = 0; game.phase !== 'over'; turns++) {
        expect(turns, `game ${seed} does not end`).toBeLessThan(60);
        const hint = botHint(game, data, hinter);
        if (!hint) throw new Error(`game ${seed}: no hint`);
        const hidden = game.words.filter((_, card) => game.revealed[card] === null);
        const about = `game ${seed}: "${hint.word}" for ${hidden.join(' ')}`;

        expect(checkHint(hint.word, game, lang), about).toEqual({ ok: true, word: hint.word });
        expect(unsaid.has(hint.word), `${about}: a word that is never said`).toBe(false);
        expect(said.has(hint.word), `${about}: said twice`).toBe(false);
        expect(hidden.map(start), `${about}: the start of a card`).not.toContain(start(hint.word));
        expect(formOfCard(data, hidden)(hint.word), `${about}: a form of a card`).toBe(false);
        said.add(hint.word);

        expect(hint.count, about).toBeGreaterThanOrEqual(1);
        expect(hint.count, about).toBeLessThanOrEqual(hinter.kMax);
        expect(new Set(hint.intended).size, about).toBe(hint.count);
        for (const card of hint.intended) {
          expect(game.map[card], about).toBe(game.turn);
          expect(game.revealed[card], about).toBeNull();
        }

        const team = game.turn;
        play({ t: 'hint', word: hint.word, count: hint.count, seatId: `${team}-hinter-1` });
        while (game.phase === 'guess' && game.turn === team) {
          const guess = botGuess(seenByGuesser(game), data, guesser);
          if (!guess) throw new Error(`game ${seed}: no guess`);
          play(guess);
        }
      }
    }
  });

  it('know the forms of a card from other words that are close to it', () => {
    const pairs = FORMS[lang] ?? { refused: '', fair: '' };
    const isForm = (pair: string) => {
      const [card, word] = pair.split('/') as [string, string];
      return formOfCard(data, [card])(word);
    };
    const { refused, fair } = pairs;
    expect(refused.split(' ').filter((pair) => pair && !isForm(pair))).toEqual([]);
    expect(fair.split(' ').filter((pair) => pair && isForm(pair))).toEqual([]);
  });

  it('understand a word as a person types it, and no word that only looks like one', () => {
    const typed = TYPED[lang] ?? { known: [], unknown: [] };
    expect(typed.known.filter((word) => findWord(data, word) === undefined)).toEqual([]);
    expect(typed.unknown.filter((word) => findWord(data, word) !== undefined)).toEqual([]);
  });
});
