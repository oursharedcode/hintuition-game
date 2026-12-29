// SPDX-License-Identifier: AGPL-3.0-only
//
// What each advertising clip shows: its words, the round that is played and the captions. The
// round goes through the game's own rules, so a clip never shows a move the game would refuse.

import {
  applyPlayerAction,
  startGame,
  takeSeat,
  type CardKind,
  type PlayerAction,
  type Role,
  type Room,
  type Team,
} from '@hintuition/shared';

export const FPS = 30;
export const CLIP_SEC = 29;

/** A line above the phone or the TV, from one second of its scene to another. */
export interface Caption {
  from: number;
  to: number;
  /** A line break in it is kept, and then the text is broken nowhere else. */
  text: string;
  /** Large and white, for the dark of the fireworks. */
  shout?: boolean;
}

/** What happens in a scene, at a second of that scene. */
export type Step =
  /** The phone's own player taps this element. */
  | { at: number; tap: string }
  /** The phone's own player types, a letter each `every` seconds. */
  | { at: number; type: string; every: number }
  /** Another player moves, on a phone we do not see. */
  | { at: number; player: string; move: PlayerAction };

export interface Scene {
  name: 'intro' | 'hinter' | 'tv' | 'guesser' | 'end';
  sec: number;
  captions: Caption[];
  /** Whose phone it is. The TV is no player's, and a scene with neither is a title. */
  player?: string;
  /** Seconds played before the scene opens. */
  before?: number;
  /** How fast the screen's time runs until a second of the scene, to shorten a wait. */
  fast?: { until: number; times: number };
  /** When the fireworks light up and go out: the stage is dark in between. */
  night?: { from: number; to: number };
  steps: Step[];
}

export interface Clip {
  name: string;
  lang: string;
  dir: 'ltr' | 'rtl';
  /** Bells ring with the fireworks, not bangs, which are no party sound in a country at war. */
  quiet: boolean;
  /** The rows of the title, with its labels under them, and of the closing, whose QR code opens the link. */
  title: { labels: string[]; lines: string[] };
  closing: { greeting: string; address: string; link: string };
  room: Room;
  scenes: Scene[];
}

const ADDRESS = 'oursharedcode.com/hintuition';
const LINK = 'https://www.oursharedcode.com/hintuition/';
const CODE = 'SNWFL';
const playerId = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** Who plays in every clip. We see the Hinter's phone first, then the Guesser's. */
const HINTER = playerId(1);
const GUESSER = playerId(2);
const TEAMMATE = playerId(3);
const SEATS: readonly [id: string, team: Team, role: Role][] = [
  [HINTER, 'blue', 'hinter'],
  [GUESSER, 'blue', 'guesser'],
  [TEAMMATE, 'blue', 'guesser'],
  [playerId(4), 'orange', 'hinter'],
  [playerId(5), 'orange', 'guesser'],
];

/** Whose each card is, row by row: the same in every clip, so the same places are tapped. */
const MAP = [
  'blue orange orange blue',
  'neutral blue orange blue',
  'orange blue trap orange',
  'blue orange blue neutral',
  'neutral orange blue neutral',
].flatMap((row) => row.split(' ')) as CardKind[];

/** A hint and the cards opened on it, as many as the hint says. */
type Turn = [hint: string, ...cards: string[]];

/** What every clip in a language says. */
interface Said {
  dir: Clip['dir'];
  /** The players, in the order of `SEATS`. */
  names: string[];
  /** The title's lines. */
  lines: string[];
  sees: string;
  gives: string;
  /** Above the TV: the owner's words, with the line broken at the dash. */
  tv: string;
  won: string;
  hurray: string;
}

const SAID: Record<'en' | 'ru' | 'uk' | 'he', Said> = {
  en: {
    dir: 'ltr',
    names: ['Amy', 'Ben', 'Chloe', 'Dan', 'Emma'],
    lines: ['Two teams.', 'One-word hints.'],
    sees: 'The Hinter sees the answers',
    gives: 'and gives a one-word hint',
    tv: 'The board on the TV screen\u00a0—\na big game!',
    won: 'Victory!',
    hurray: 'Hurray!',
  },
  ru: {
    dir: 'ltr',
    names: ['Аня', 'Боря', 'Вика', 'Гоша', 'Даша'],
    lines: ['Две команды.', 'Намёки в одно слово.'],
    sees: 'Мастер намёков видит цвета',
    gives: 'и даёт намёк в одно слово',
    tv: 'Игровое поле на ТВ-экране\u00a0—\nбольшая игра!',
    won: 'Победа!',
    hurray: 'Ура!',
  },
  uk: {
    dir: 'ltr',
    names: ['Аліна', 'Богдан', 'Віка', 'Гнат', 'Дарина'],
    lines: ['Дві команди.', 'Підказки одним\u00a0словом.'],
    sees: 'Підказувач бачить кольори',
    gives: 'і дає підказку одним словом',
    tv: 'Ігрове поле на ТБ-екрані\u00a0—\nвелика гра!',
    won: 'Перемога!',
    hurray: 'Ура!',
  },
  he: {
    dir: 'rtl',
    names: ['נועה', 'איתי', 'מאיה', 'עומר', 'יעל'],
    lines: ['שתי קבוצות.', 'רמזים של מילה אחת.'],
    sees: 'הרמזן רואה את הצבעים',
    gives: 'ונותן רמז של מילה אחת',
    tv: 'לוח המשחק על מסך הטלוויזיה\u00a0–\nמשחק גדול!',
    won: 'ניצחון!',
    hurray: 'הידד!',
  },
};

/** The round of a clip. What happens in it, and when, is the same in each clip of its kind. */
interface Round {
  lang: keyof typeof SAID;
  /** Under the title, one below the other. */
  labels: string[];
  /** The board, row by row. */
  words: string[];
  /** The turns before the clip, Blue first. */
  turns: Turn[];
  /** The turn we see: Blue's last two words. */
  last: [hint: string, first: string, second: string];
}

interface Holiday extends Round {
  name: string;
  greeting: string;
  captions: { looks: string; guest: string; left: string };
}

interface Everyday extends Round {
  /**
   * A feast the game has no dressing for: the clip's name, and the greeting at the fireworks, where
   * a clip for every day cheers.
   */
  feast?: { name: string; greeting: string };
  captions: { asks: string; more: string; trap: string };
}

function acted(room: Room, seatId: string, action: PlayerAction): Room {
  const result = applyPlayerAction(room, seatId, action, 0);
  if (!result.ok) throw new Error(`${seatId} cannot ${JSON.stringify(action)}: ${result.error}`);
  return result.room;
}

/** A player's move, or an error that names it. */
export function moved(room: Room, id: string, action: PlayerAction): Room {
  const seat = room.seats.find((s) => s.playerId === id);
  if (!seat) throw new Error(`${id} has no seat`);
  return acted(room, seat.id, action);
}

const cardOf = (room: Room, word: string): number => {
  const card = room.game?.words.indexOf(word) ?? -1;
  if (card < 0) throw new Error(`No card "${word}" on the board`);
  return card;
};

/** The room when the clip starts: everyone seated, and the turns so far played. */
function roomOf({ lang, words, turns }: Round, christmas: boolean): Room {
  const { names } = SAID[lang];
  let room: Room = {
    code: CODE,
    hostPlayerId: GUESSER,
    settings: {
      board: '4x5',
      lang,
      themes: [],
      difficulty: 'normal',
      hintSec: 0,
      guessSec: 0,
      botLevel: 'normal',
      christmas,
    },
    seats: [],
    players: SEATS.map(([id], i) => ({ playerId: id, name: names[i]!, connected: true })),
    boardScreens: 0,
    usedWords: [],
    lastActivity: 0,
  };
  SEATS.forEach(([id, team, role], i) => {
    const seated = takeSeat(room, id, names[i]!, team, role);
    if (!seated.ok) throw new Error(`${names[i]} cannot sit: ${seated.error}`);
    room = seated.room;
  });
  const board = { words: words.flatMap((row) => row.split(' ')), map: MAP };
  room = { ...room, game: startGame({ ...board, starting: 'blue' }, 0, room.settings) };
  for (const [word, ...cards] of turns) {
    const team = room.game!.turn;
    const seat = (role: Role) => room.seats.find((s) => s.team === team && s.role === role)!.id;
    room = acted(room, seat('hinter'), { t: 'hint', word, count: cards.length });
    for (const card of cards) {
      room = acted(room, seat('guesser'), { t: 'reveal', card: cardOf(room, card) });
    }
    if (room.game!.turn === team) room = acted(room, seat('guesser'), { t: 'endTurn' });
  }
  return room;
}

const INTRO: Scene = { name: 'intro', sec: 3, captions: [], steps: [] };

/** The Hinter's phone: the secret colours until a second, then the hint. */
function hinting({ lang, last }: Round, until: number, sec: number): Scene {
  const { sees, gives } = SAID[lang];
  return {
    name: 'hinter',
    sec,
    player: HINTER,
    captions: [
      { from: 0, to: until, text: sees },
      { from: until, to: sec, text: gives },
    ],
    steps: [
      { at: until - 0.6, tap: '[data-testid=hint-word]' },
      { at: until - 0.2, type: last[0], every: 0.15 },
      { at: until + 1.2, tap: '[data-testid=hint-count] + button' },
      { at: until + 1.8, tap: 'button[type=submit]' },
    ],
  };
}

/** The seconds of the TV's scene, and those its hint is up before the scene opens. */
export const TV_SEC = 4;
const TV_BEFORE = 1.6;

/**
 * The TV in the room, a Board screen: the hint has just come, large, for players and spectators
 * alike, and flies to its line under the board.
 */
function watching({ lang, last: [hint] }: Round): Scene {
  return {
    name: 'tv',
    sec: TV_SEC,
    captions: [{ from: 0, to: TV_SEC, text: SAID[lang].tv }],
    before: TV_BEFORE,
    steps: [{ at: 0.1 - TV_BEFORE, player: HINTER, move: { t: 'hint', word: hint, count: 2 } }],
  };
}

/** The seconds at which a teammate marks a card, and we tap it and open it. */
type Opened = [marked: number, tapped: number, opened: number];

/** The Guesser's phone: the hint comes, and its two cards are opened. */
function guessing(
  { last: [hint, ...words] }: Round,
  room: Room,
  times: [Opened, Opened],
  scene: Pick<Scene, 'sec' | 'captions' | 'night'>,
): Scene {
  const found = words.flatMap((word, i): Step[] => {
    const card = cardOf(room, word);
    const [marked, tapped, opened] = times[i]!;
    return [
      { at: marked, player: TEAMMATE, move: { t: 'suggest', card } },
      { at: tapped, tap: `[data-testid=card]:nth-child(${card + 1})` },
      { at: opened, tap: '[data-testid=reveal]' },
    ];
  });
  return {
    name: 'guesser',
    ...scene,
    player: GUESSER,
    before: 0.9,
    fast: { until: 2, times: 1.3 },
    steps: [{ at: -0.8, player: HINTER, move: { t: 'hint', word: hint, count: 2 } }, ...found],
  };
}

/** Santa comes between the two cards, and the fireworks are the game's own, on the phone. */
function holiday(round: Holiday): Clip {
  const { name, lang, labels, greeting, captions } = round;
  const { dir, lines, won, hurray } = SAID[lang];
  const room = roomOf(round, true);
  return {
    name,
    lang,
    dir,
    quiet: lang === 'uk',
    title: { labels, lines },
    closing: { greeting, address: ADDRESS, link: LINK },
    room,
    scenes: [
      INTRO,
      hinting(round, 1.5, 4.6),
      watching(round),
      guessing(
        round,
        room,
        [
          [2.3, 2.8, 3.5],
          [6, 6.8, 8.5],
        ],
        {
          sec: 14.9,
          captions: [
            { from: 0, to: 3.6, text: captions.looks },
            { from: 3.7, to: 6.4, text: captions.guest },
            { from: 6.4, to: 8.5, text: captions.left },
            { from: 8.6, to: 9.9, text: won },
            { from: 9.95, to: 14.8, text: hurray, shout: true },
          ],
          night: { from: 9.9, to: 14.9 },
        },
      ),
      { name: 'end', sec: 2.5, captions: [], steps: [] },
    ],
  };
}

/**
 * The game as it is all year round. It has no fireworks of its own then, so they are not on the
 * phone but around the closing, where they promise nothing.
 */
function everyday(round: Everyday): Clip {
  const { lang, labels, captions, feast } = round;
  const { dir, lines, won, hurray } = SAID[lang];
  const room = roomOf(round, false);
  return {
    name: feast?.name ?? `${lang}-everyday`,
    lang,
    dir,
    quiet: lang === 'uk',
    title: { labels, lines },
    closing: { greeting: feast?.greeting ?? hurray, address: ADDRESS, link: LINK },
    room,
    scenes: [
      INTRO,
      hinting(round, 1.9, 5.2),
      watching(round),
      guessing(
        round,
        room,
        [
          [2.9, 3.5, 4.2],
          [6.3, 7.1, 8.1],
        ],
        {
          sec: 10.3,
          captions: [
            { from: 0, to: 4.2, text: captions.asks },
            { from: 4.3, to: 6.1, text: captions.more },
            { from: 6.1, to: 8, text: captions.trap },
            { from: 8.2, to: 10.3, text: won },
          ],
        },
      ),
      // It stays dark to the last frame.
      { name: 'end', sec: 6.5, captions: [], night: { from: 0, to: 7 }, steps: [] },
    ],
  };
}

/** The Hebrew round, which two clips play. */
const HEBREW: Everyday = {
  lang: 'he',
  labels: ['משחק מילים לחברים'],
  words: [
    'מטוס גיטרה גמל לימון',
    'סבון גבינה דרקון ירח',
    'תוף נשר כריש עוגן',
    'בננה אופניים מקלדת מטרייה',
    'מנורה טירה ינשוף קקטוס',
  ],
  turns: [
    ['כנפיים', 'מטוס', 'נשר'],
    ['מוזיקה', 'גיטרה', 'תוף'],
    ['צהוב', 'לימון', 'בננה'],
    ['אביר', 'דרקון', 'טירה'],
    ['לילה', 'ירח', 'ינשוף'],
    ['מדבר', 'קקטוס'],
  ],
  last: ['עכבר', 'גבינה', 'מקלדת'],
  captions: {
    asks: 'אילו שתי מילים מתאימות?',
    more: 'נכון! עוד מילה אחת…',
    trap: 'אבל קלף אחד הוא מלכודת…',
  },
};

export const CLIPS: readonly Clip[] = [
  holiday({
    name: 'ru-new-year',
    lang: 'ru',
    labels: ['Новый год 2027'],
    greeting: 'С Новым годом!',
    words: [
      'елка робот валенок сани',
      'лампа куранты пирог снеговик',
      'варежка подарок пират хоровод',
      'медведь барабан фейерверк зонт',
      'кактус самолет мандарин коньки',
    ],
    turns: [
      ['запах', 'елка', 'мандарин'],
      ['бабушка', 'пирог', 'варежка'],
      ['север', 'медведь', 'сани'],
      ['механизм', 'робот', 'самолет'],
      ['дети', 'подарок', 'снеговик'],
      ['танец', 'коньки'],
    ],
    last: ['полночь', 'куранты', 'фейерверк'],
    captions: {
      looks: 'Команда ищет свои слова',
      guest: 'Угадали! Встречайте гостя',
      left: 'Осталось одно слово…',
    },
  }),
  holiday({
    name: 'en-christmas',
    lang: 'en',
    labels: ['Christmas 2026', 'New Year 2027'],
    greeting: 'Happy holidays!',
    words: [
      'pine airplane wreath mistletoe',
      'lamp sleigh fireplace lipstick',
      'mitten gift pirate drum',
      'candy icicle chimney umbrella',
      'cactus angel cinnamon penguin',
    ],
    turns: [
      ['scent', 'pine', 'cinnamon'],
      ['warm', 'fireplace', 'mitten'],
      ['kiss', 'mistletoe', 'lipstick'],
      ['wings', 'airplane', 'angel'],
      ['wrapped', 'gift', 'candy'],
      ['cold', 'penguin'],
    ],
    last: ['Santa', 'sleigh', 'chimney'],
    captions: {
      looks: 'The team finds its words',
      guest: 'Got it! Here comes Santa',
      left: 'One word to go…',
    },
  }),
  holiday({
    name: 'uk-christmas',
    lang: 'uk',
    labels: ['Різдво 2026'],
    greeting: 'Веселих свят!',
    words: [
      'ялинка робот сніжинка сани',
      'лампа кутя камін подарунок',
      'рукавичка олень пірат барабан',
      'хлопавка бурулька зірка парасолька',
      'кактус літак кориця ковзани',
    ],
    turns: [
      ['аромат', 'ялинка', 'кориця'],
      ['тепло', 'камін', 'рукавичка'],
      ['упряжка', 'олень', 'сани'],
      ['техніка', 'робот', 'літак'],
      ['сюрприз', 'подарунок', 'хлопавка'],
      ['лід', 'ковзани'],
    ],
    last: ['Різдво', 'кутя', 'зірка'],
    captions: {
      looks: 'Команда шукає свої слова',
      guest: 'Вгадали! Зустрічайте гостя',
      left: 'Залишилося одне слово…',
    },
  }),
  everyday({
    lang: 'en',
    labels: ['Party word game'],
    words: [
      'airplane guitar camel lemon',
      'soap cheese dragon moon',
      'drum eagle shark anchor',
      'banana bicycle keyboard umbrella',
      'lamp castle owl cactus',
    ],
    turns: [
      ['wings', 'airplane', 'eagle'],
      ['music', 'guitar', 'drum'],
      ['yellow', 'lemon', 'banana'],
      ['princess', 'dragon', 'castle'],
      ['night', 'moon', 'owl'],
      ['desert', 'cactus'],
    ],
    last: ['mouse', 'cheese', 'keyboard'],
    captions: {
      asks: 'Which two words fit?',
      more: 'Got it! One word to go…',
      trap: 'But one card is a trap…',
    },
  }),
  everyday({
    lang: 'ru',
    labels: ['Игра для компании'],
    words: [
      'самолет гитара верблюд лимон',
      'мыло сыр дракон луна',
      'барабан орел акула якорь',
      'банан велосипед клавиатура зонт',
      'лампа замок сова кактус',
    ],
    turns: [
      ['крылья', 'самолет', 'орел'],
      ['музыка', 'гитара', 'барабан'],
      ['жёлтый', 'лимон', 'банан'],
      ['рыцарь', 'дракон', 'замок'],
      ['ночь', 'луна', 'сова'],
      ['пустыня', 'кактус'],
    ],
    last: ['мышка', 'сыр', 'клавиатура'],
    captions: {
      asks: 'Какие два слова подходят?',
      more: 'Угадали! Ещё одно слово…',
      trap: 'Но одна карточка\u00a0— ловушка…',
    },
  }),
  everyday({
    lang: 'uk',
    labels: ['Гра для компанії'],
    words: [
      'літак гітара верблюд лимон',
      'мило сир дракон місяць',
      'барабан орел акула якір',
      'банан велосипед клавіатура парасолька',
      'лампа замок сова кактус',
    ],
    turns: [
      ['крила', 'літак', 'орел'],
      ['музика', 'гітара', 'барабан'],
      ['жовтий', 'лимон', 'банан'],
      ['лицар', 'дракон', 'замок'],
      ['ніч', 'місяць', 'сова'],
      ['пустеля', 'кактус'],
    ],
    last: ['миша', 'сир', 'клавіатура'],
    captions: {
      asks: 'Які два слова пасують?',
      more: 'Вгадали! Ще одне слово…',
      trap: 'Але одна картка\u00a0— пастка…',
    },
  }),
  everyday(HEBREW),
  // The New Year in Hebrew (owner): the round of every day, so with no Santa, who is no guest of
  // that feast. Its greeting is that of the civil year, not of the Jewish one in autumn.
  everyday({
    ...HEBREW,
    labels: ['השנה האזרחית 2027'],
    feast: { name: 'he-new-year', greeting: 'שנה אזרחית טובה!' },
  }),
];
