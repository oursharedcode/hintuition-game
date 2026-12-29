// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import type { GameView, RoomView, Seat } from '@hintuition/shared';
import {
  canEndTurn,
  cardLook,
  cardsLeft,
  dutyOf,
  hintKey,
  initialOf,
  isGameError,
  layoutOf,
  logCards,
  pickOf,
  suggestTaps,
  takeoverSeats,
  timerShare,
  tintOf,
} from './game.ts';

const words = Array.from({ length: 20 }, (_, i) => `w${i}`);
const game = (over: Partial<GameView> = {}): GameView => ({
  words,
  map: words.map(() => null),
  revealed: words.map(() => null),
  starting: 'blue',
  turn: 'blue',
  phase: 'hint',
  revealsLeft: 0,
  log: [],
  suggestions: {},
  ...over,
});

const seat = (id: string, team: Seat['team'], role: Seat['role'], name = id): Seat => ({
  id,
  team,
  role,
  kind: 'human',
  playerId: `p-${id}`,
  name,
  connected: true,
});

const settings: RoomView['settings'] = {
  board: '4x5',
  lang: 'en',
  themes: [],
  difficulty: 'normal',
  hintSec: 60,
  guessSec: 90,
  botLevel: 'normal',
  christmas: false,
};

describe('tintOf and hintKey (D-21)', () => {
  const entry = { team: 'blue' as const, word: 'tree', count: 2, reveals: [] };
  const guessing = game({
    phase: 'guess',
    hint: { word: 'tree', count: 2, seatId: 'bh' },
    log: [entry],
  });

  it('tints the page in the turn’s team colour: 25 % while hinting, 50 % while guessing', () => {
    expect(tintOf(game())).toEqual({ team: 'blue', share: 25 });
    expect(tintOf(game({ turn: 'orange' }))).toEqual({ team: 'orange', share: 25 });
    expect(tintOf(guessing)).toEqual({ team: 'blue', share: 50 });
    expect(tintOf({ ...guessing, turn: 'orange' })).toEqual({ team: 'orange', share: 50 });
    expect(tintOf(game({ phase: 'over', winner: 'blue' }))).toBeNull();
  });

  it('gives each hint its own key, and 0 while no hint is up', () => {
    expect(hintKey(game())).toBe(0);
    expect(hintKey(guessing)).toBe(1);
    const next = {
      ...guessing,
      turn: 'orange' as const,
      log: [entry, { ...entry, team: 'orange' as const }],
    };
    expect(hintKey(next)).toBe(2);
    expect(hintKey({ ...next, phase: 'hint', hint: undefined })).toBe(0);
  });
});

describe('layoutOf and cardsLeft', () => {
  it('finds the board from its card count', () => {
    expect(layoutOf(20).cols).toBe(4);
    expect(layoutOf(25).cols).toBe(5);
  });

  it('counts the starting team’s eight and the other team’s seven, less those revealed', () => {
    const revealed = words.map(() => null) as GameView['revealed'];
    revealed[0] = 'blue';
    revealed[1] = 'orange';
    revealed[2] = 'blue';
    expect(cardsLeft(game({ revealed }), 'blue')).toBe(6);
    expect(cardsLeft(game({ revealed }), 'orange')).toBe(6);
  });
});

describe('canEndTurn', () => {
  it('needs the guess phase and one reveal this turn', () => {
    const entry = { team: 'blue' as const, word: 'sea', count: 2, reveals: [] as number[] };
    expect(canEndTurn(game())).toBe(false);
    expect(canEndTurn(game({ phase: 'guess', log: [entry] }))).toBe(false);
    expect(canEndTurn(game({ phase: 'guess', log: [{ ...entry, reveals: [3] }] }))).toBe(true);
  });
});

describe('dutyOf', () => {
  const hinter = seat('bh', 'blue', 'hinter');
  const guesser = seat('bg', 'blue', 'guesser');
  const other = seat('og', 'orange', 'guesser');

  it('gives the hint to the current team’s Hinter, then the guess to its Guessers', () => {
    expect(dutyOf(game(), hinter)).toBe('hint');
    expect(dutyOf(game(), guesser)).toBe('wait');
    expect(dutyOf(game({ phase: 'guess' }), guesser)).toBe('guess');
    expect(dutyOf(game({ phase: 'guess' }), hinter)).toBe('wait');
  });

  it('leaves the other team waiting, a player with no seat watching, and ends at over', () => {
    expect(dutyOf(game({ phase: 'guess' }), other)).toBe('wait');
    expect(dutyOf(game(), undefined)).toBe('watch');
    expect(dutyOf(game({ phase: 'over' }), hinter)).toBe('over');
  });
});

describe('picks', () => {
  const g = game({ phase: 'guess', suggestions: { 3: ['a', 'b'], 5: ['b'] } });

  it('finds the card a seat has marked', () => {
    expect(pickOf(g, 'a')).toBe(3);
    expect(pickOf(g, 'c')).toBeNull();
    expect(pickOf(g, undefined)).toBeNull();
  });

  it('moves a pick: off the old card, onto the new one', () => {
    expect(suggestTaps(g, 'a', 7)).toEqual([3, 7]);
    expect(suggestTaps(g, 'c', 7)).toEqual([7]);
  });

  it('takes a pick off when its card is tapped again', () => {
    expect(suggestTaps(g, 'a', 3)).toEqual([3]);
    expect(suggestTaps(g, 'b', 5)).toEqual([3, 5]);
  });

  it('marks a pick with the first letter of the name', () => {
    const seats = [seat('a', 'blue', 'guesser', 'émile'), seat('b', 'blue', 'guesser', ' ')];
    expect(initialOf(seats, 'a')).toBe('É');
    expect(initialOf(seats, 'b')).toBe('?');
    expect(initialOf(seats, 'z')).toBe('?');
  });
});

describe('timerShare', () => {
  it('is null with no timer or once the game is over', () => {
    expect(timerShare(game(), settings, 0)).toBeNull();
    expect(timerShare(game({ phase: 'over', timerEndsAt: 10 }), settings, 0)).toBeNull();
  });

  it('runs from 1 to 0 over the timer of the phase', () => {
    expect(timerShare(game({ timerEndsAt: 60_000 }), settings, 0)).toBe(1);
    expect(timerShare(game({ timerEndsAt: 60_000 }), settings, 30_000)).toBe(0.5);
    expect(timerShare(game({ phase: 'guess', timerEndsAt: 90_000 }), settings, 45_000)).toBe(0.5);
  });

  it('stays between full and empty when the phone’s clock is wrong', () => {
    expect(timerShare(game({ timerEndsAt: 60_000 }), settings, -1e9)).toBe(1);
    expect(timerShare(game({ timerEndsAt: 60_000 }), settings, 1e9)).toBe(0);
  });
});

describe('cardLook', () => {
  it('gives every revealed kind but neutral a mark, and fills it', () => {
    expect(cardLook('blue', true)).toMatchObject({
      mark: '▲',
      box: expect.stringContaining('from-blue/60'),
    });
    expect(cardLook('orange', true).mark).toBe('■');
    expect(cardLook('trap', true)).toMatchObject({
      mark: '✕',
      box: expect.stringContaining('bg-ink'),
    });
    // Grey with white words (D-26); team cards keep ink words.
    expect(cardLook('neutral', true)).toMatchObject({
      mark: '',
      box: expect.stringContaining('from-ink/65 to-ink/65 text-paper'),
    });
    expect(cardLook('blue', true).box).toContain('text-ink');
  });

  it('lays every revealed tint on the card’s own white, so the page’s tint never shows (D-21)', () => {
    for (const kind of ['blue', 'orange', 'neutral'] as const) {
      expect(cardLook(kind, true).box).toMatch(/^bg-paper bg-linear-to-b from-\w+\/\d+ to-/);
    }
    expect(cardLook('trap', true).box).toMatch(/^bg-ink /);
  });

  it('shows the Hinter thick borders and marks, and a Guesser a plain outline', () => {
    expect(cardLook('blue', false).box).toContain('border-4 border-blue');
    expect(cardLook('trap', false).mark).toBe('✕');
    expect(cardLook('neutral', false).box).toContain('border-dashed');
    expect(cardLook(null, false)).toEqual({
      box: 'bg-paper border border-ink',
      mark: '',
      markColor: '',
      lost: 0,
    });
  });

  it('draws every border twice as thick on a Hinter’s own screen, and fills the hidden trap with ink (D-33)', () => {
    for (const kind of ['blue', 'orange'] as const) {
      expect(cardLook(kind, false).box).toContain(`border-4 border-${kind}`);
      expect(cardLook(kind, false, true).box).toContain(`border-8 border-${kind}`);
      expect(cardLook(kind, true).box).toContain(`border-2 border-${kind}`);
      expect(cardLook(kind, true, true).box).toContain(`border-4 border-${kind}`);
    }
    expect(cardLook('neutral', false).box).toContain('border-2 border-dashed');
    expect(cardLook('neutral', false, true).box).toContain('border-4 border-dashed');
    // Every other screen keeps the hidden trap white with an ink border, as at a game's end.
    expect(cardLook('trap', false)).toEqual({
      box: 'bg-paper border-4 border-ink',
      mark: '✕',
      markColor: 'text-ink',
      lost: 0,
    });
    expect(cardLook('trap', false, true)).toEqual({
      box: 'bg-ink text-paper border-8 border-ink',
      mark: '✕',
      markColor: '',
      lost: 8,
    });
    // The border takes room from the word, and FitText is told how much: 4 px a side on a
    // team's card, 2 px a side on a neutral or a revealed one, none on any other screen.
    expect(cardLook('blue', false, true).lost).toBe(8);
    expect(cardLook('neutral', false, true).lost).toBe(4);
    expect(cardLook('orange', true, true).lost).toBe(4);
    expect(cardLook('orange', true).lost).toBe(0);
    // A Guesser's card tells nothing, on a Hinter's screen or not.
    expect(cardLook(null, false, true)).toEqual(cardLook(null, false));
  });
});

describe('isGameError', () => {
  it('knows the hint and move refusals', () => {
    expect(isGameError('same-as-card')).toBe(true);
    expect(isGameError('no-reveal-yet')).toBe(true);
    expect(isGameError('seat-taken')).toBe(false);
  });
});

describe('logCards', () => {
  const map = words.map(() => null) as GameView['map'];
  map[0] = 'blue';
  map[1] = 'trap';
  map[2] = 'neutral';
  const entry = { team: 'blue' as const, word: 'sea', count: 2, reveals: [1] };

  it('marks each card by its kind, and lists a bot’s targets when the view has them', () => {
    expect(logCards(game({ map }), { ...entry, intended: [0, 2] })).toEqual({
      revealed: ['✕\u00a0w1'],
      intended: ['▲\u00a0w0', 'w2'],
    });
  });

  it('lists no targets without them', () => {
    expect(logCards(game({ map }), entry).intended).toEqual([]);
  });
});

describe('takeoverSeats (HN-ROOM-6)', () => {
  const HOST = 'p-bh';
  const room = (seats: Seat[], over: Partial<RoomView> = {}): RoomView => ({
    code: 'BCDFG',
    hostPlayerId: HOST,
    settings,
    seats,
    players: [],
    boardScreens: 0,
    lastActivity: 0,
    game: game(),
    ...over,
  });
  const away = (s: Seat): Seat => ({ ...s, connected: false, away: true });
  const four = [
    seat('bh', 'blue', 'hinter'),
    seat('bg', 'blue', 'guesser'),
    away(seat('oh', 'orange', 'hinter')),
    away(seat('og', 'orange', 'guesser')),
  ];
  const ids = (view: RoomView, playerId = HOST) => takeoverSeats(view, playerId).map((s) => s.id);

  it('offers the host the seats of players who have been away for a minute', () => {
    expect(ids(room(four))).toEqual(['oh', 'og']);
    expect(ids(room(four), 'p-bg')).toEqual([]);
    // A seat that a bot already plays is not offered again.
    const held = four.map((s): Seat => (s.id === 'og' ? { ...s, byBot: true } : s));
    expect(ids(room(held))).toEqual(['oh']);
  });

  it('offers none outside a running game, or where bots do not know the words', () => {
    const lobby = room(four);
    delete lobby.game;
    expect(ids(lobby)).toEqual([]);
    expect(ids(room(four, { game: game({ phase: 'over' }) }))).toEqual([]);
    expect(ids(room(four, { settings: { ...settings, lang: 'de' } }))).toEqual([]);
  });

  it('leaves a Guesser’s seat to the team’s other Guessers', () => {
    expect(ids(room([...four, seat('og2', 'orange', 'guesser')]))).toEqual(['oh']);
  });
});
