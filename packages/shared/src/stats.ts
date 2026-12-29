// SPDX-License-Identifier: AGPL-3.0-only
//
// The visitor counter (D-34): what a browser may report, and what the stats page reads back. Every
// value is a label from a fixed list: no name, no room code, no id and no free text can travel.
// The client takes only types from here, so none of this reaches the first load (HN-NFR-1).

import { z } from 'zod';
import { UI_LANGS } from './languages.ts';
import type { Level } from './rules/types.ts';

/** Where a visit came from. The browser works it out; the referring address is never sent. */
export const SOURCES = [
  'direct',
  /** A room's link or QR code. */
  'invite',
  'search',
  'social',
  /** Another page of oursharedcode.com. */
  'oursharedcode',
  /** One of the owner's other games. */
  'games',
  'other',
] as const;
export type Source = (typeof SOURCES)[number];

export const SCREENS = ['phone', 'larger'] as const;
export type Screen = (typeof SCREENS)[number];

/** Whether the tab made the room or came into one. */
export const ROOM_ROLES = ['created', 'joined'] as const;
export type RoomRole = (typeof ROOM_ROLES)[number];

/** The buttons of the Support Author sheet (HN-SUP-1). */
export const GIFT_WAYS = ['payid', 'sponsors', 'lightning', 'kofi', 'paypal'] as const;
export type GiftWay = (typeof GIFT_WAYS)[number];

/**
 * The screen the Support Author sheet was opened on (D-41). `over` is a finished game, and `qr` is
 * the phone that came by the TV's QR code.
 */
export const SUPPORT_SCREENS = ['home', 'lobby', 'game', 'over', 'credits', 'qr'] as const;
export type SupportScreen = (typeof SUPPORT_SCREENS)[number];

/** How many people play in a game that has bots (D-41). */
export const BOT_PEOPLE = ['one', 'several'] as const;
export type BotPeople = (typeof BOT_PEOPLE)[number];

/** The levels of the bots. */
export const STAT_LEVELS = ['easy', 'normal', 'hard'] as const satisfies readonly Level[];

/** What a player did in a game with bots (D-42). `left` is a tap on Leave before the end. */
export const PLAYER_STEPS = ['started', 'finished', 'left'] as const;
export type PlayerStep = (typeof PLAYER_STEPS)[number];

/** The two Share buttons (D-40): a room's link, and the game's own address. */
export const SHARES = ['room', 'game'] as const;
export type Shareable = (typeof SHARES)[number];

const lang = z.enum(UI_LANGS.map((l) => l.code));

/** One step of one browser tab. A strict object: a field we do not know is refused, not dropped. */
export const statEvent = z.discriminatedUnion('e', [
  z.strictObject({
    e: z.literal('visit'),
    lang,
    from: z.enum(SOURCES),
    screen: z.enum(SCREENS),
  }),
  /** The TV page or a Board screen: a screen in the room, not a visitor. */
  z.strictObject({ e: z.literal('tv'), lang }),
  z.strictObject({ e: z.literal('room'), lang, role: z.enum(ROOM_ROLES) }),
  z.strictObject({ e: z.literal('game'), lang, role: z.enum(ROOM_ROLES) }),
  /** A game with bots in it, reported by the tab that made the room. */
  z.strictObject({
    e: z.literal('bots'),
    lang,
    people: z.enum(BOT_PEOPLE),
    level: z.enum(STAT_LEVELS),
  }),
  /** A step of one player in such a game, reported by the player's own tab. */
  z.strictObject({
    e: z.literal('withbots'),
    lang,
    people: z.enum(BOT_PEOPLE),
    did: z.enum(PLAYER_STEPS),
  }),
  /** `at` is missing from a tab that was opened before D-41. */
  z.strictObject({ e: z.literal('support'), lang, at: z.enum(SUPPORT_SCREENS).optional() }),
  /** A tap on a Share button, whether or not anything was then sent. */
  z.strictObject({ e: z.literal('share'), lang, what: z.enum(SHARES) }),
  z.strictObject({ e: z.literal('gift'), lang, way: z.enum(GIFT_WAYS) }),
]);
export type StatEvent = z.infer<typeof statEvent>;

/**
 * The name a day's total is kept under: the event and its labels, always in this order, such as
 * `visit|en|direct|phone` or `game|ru|joined`.
 */
export function statKey(event: StatEvent): string {
  switch (event.e) {
    case 'visit':
      return [event.e, event.lang, event.from, event.screen].join('|');
    case 'room':
    case 'game':
      return [event.e, event.lang, event.role].join('|');
    case 'gift':
      return [event.e, event.lang, event.way].join('|');
    case 'bots':
      return [event.e, event.lang, event.people, event.level].join('|');
    case 'withbots':
      return [event.e, event.lang, event.people, event.did].join('|');
    case 'share':
      return [event.e, event.lang, event.what].join('|');
    case 'support':
      return event.at ? [event.e, event.lang, event.at].join('|') : `${event.e}|${event.lang}`;
    case 'tv':
      return [event.e, event.lang].join('|');
  }
}

/** The country of a visit when the network does not know it. */
export const NOT_KNOWN = 'ZZ';

/** Days of totals kept; older ones are deleted. */
export const STATS_KEEP_DAYS = 400;

/** What `GET /stats/summary` answers. Days are UTC dates, `YYYY-MM-DD`. */
export interface StatsSummary {
  /** The first and the last day of the period asked for; the last one is today. */
  from: string;
  to: string;
  /** The first day with anything counted, over all the days kept; null before the first visit. */
  since: string | null;
  /** Day → `statKey` → count. A day with nothing counted is missing. */
  days: Record<string, Record<string, number>>;
  /** Visits by country over the whole period, never joined to the other labels. */
  countries: Record<string, number>;
  /** Today's limit is reached: nothing more is counted until 00:00 UTC. */
  full: boolean;
}
