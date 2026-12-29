// SPDX-License-Identifier: AGPL-3.0-only
//
// The visitor counter (D-34, D-41, D-42): the opening of the page and the steps after it, each
// counted once per browser tab and sent as labels from a fixed list. The name, the room code and
// the page that led here never leave the browser. Under Do Not Track or Global Privacy Control
// nothing is sent and nothing is kept.

import type { BotPeople, Screen, Seat, Source, StatEvent } from '@hintuition/shared';
import i18n from '../i18n/index.ts';
import { API_URL } from './api.ts';
import { boardFromSearch, isTvPage, roomFromSearch } from './link.ts';

type Unlabelled<Event> = Event extends StatEvent ? Omit<Event, 'lang'> : never;
type Step = Unlabelled<StatEvent>;

/** In `sessionStorage`: the marks of the steps this tab has sent, such as `visit,room`. */
const KEY = 'hintuition.counted';

const GAMES = /^(www\.)?funny(-family|37|1)\.oursharedcode\.com$/;
const OURS = /(^|\.)oursharedcode\.com$/;
const SEARCH =
  /(^|\.)((google|yandex|yahoo)\.[a-z.]+|(bing|duckduckgo|baidu|naver|startpage|search\.brave|sogou)\.com|(ecosia|qwant)\.(org|com)|seznam\.cz|daum\.net|ya\.ru)$/;
const SOCIAL =
  /(^|\.)((facebook|fb|messenger|instagram|twitter|x|linkedin|reddit|vk|whatsapp|youtube|tiktok|pinterest|threads|discord|discordapp|tumblr|weibo|kakao)\.com|t\.co|lnkd\.in|(vk|ok)\.ru|telegram\.org|t\.me|youtu\.be|threads\.net|bsky\.app|line\.me|mastodon\.social)$/;

/** Where a visit came from: a room's link or QR code, or the kind of page that led here. */
export function sourceOf(search: string, referrer: string): Source {
  if (roomFromSearch(search)) return 'invite';
  if (!referrer) return 'direct';
  const host = /^https?:\/\/([^/:]+)/.exec(referrer)?.[1] ?? '';
  if (GAMES.test(host)) return 'games';
  if (OURS.test(host)) return 'oursharedcode';
  if (SEARCH.test(host)) return 'search';
  return SOCIAL.test(host) ? 'social' : 'other';
}

/** By the shorter side, so a phone held sideways is still a phone. */
export const screenOf = (screen: { width: number; height: number }): Screen =>
  Math.min(screen.width, screen.height) < 600 ? 'phone' : 'larger';

/**
 * How many people play beside bots, or null in a game without one. A person's seat that a bot has
 * taken over is still a person's.
 */
export function peopleWithBots(seats: readonly Pick<Seat, 'kind'>[]): BotPeople | null {
  if (!seats.some((seat) => seat.kind === 'bot')) return null;
  return seats.filter((seat) => seat.kind === 'human').length > 1 ? 'several' : 'one';
}

/**
 * What a tab counts once: the step's name. Games with bots, and what a player does in one, count
 * once for each number of people, and Share once for each button.
 */
function markOf(step: Step): string {
  if (step.e === 'bots') return `${step.e}-${step.people}`;
  if (step.e === 'withbots') return `${step.e}-${step.people}-${step.did}`;
  return step.e === 'share' ? `${step.e}-${step.what}` : step.e;
}

function asksNotToBeCounted(): boolean {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & {
    doNotTrack?: string | null;
    globalPrivacyControl?: boolean;
  };
  return globalPrivacyControl === true || doNotTrack === '1';
}

/** The same marks in memory, for a browser that refuses `sessionStorage`. */
let marks = '';

/**
 * Sends a step unless this tab has sent it. The steps after a visit count only in a tab whose
 * visit counted: a TV is not a visitor, and there can be no more steps than visits.
 */
export function countStep(step: Step): void {
  if (asksNotToBeCounted()) return;
  try {
    marks = sessionStorage.getItem(KEY) ?? marks;
  } catch {
    // Blocked: this page's own memory will do.
  }
  const sent = marks.split(',');
  const opens = step.e === 'visit' || step.e === 'tv';
  const mark = markOf(step);
  if (sent.includes(mark) || (!opens && !sent.includes('visit'))) return;
  try {
    // A plain string goes as text, so the browser needs no permission request first.
    const event = { ...step, lang: i18n.language };
    if (!navigator.sendBeacon(`${API_URL}/stats`, JSON.stringify(event))) return;
    marks = marks ? `${marks},${mark}` : mark;
    sessionStorage.setItem(KEY, marks);
  } catch {
    // Counting never gets in the way of the game.
  }
}

/** The page was opened: by a visitor, or on a TV (the TV page or a Board link). */
export function countOpening(): void {
  // A page the browser prepares ahead of time is no visit until it is shown.
  if ('prerendering' in document && document.prerendering) {
    document.addEventListener('prerenderingchange', countOpening, { once: true });
    return;
  }
  const { pathname, search } = window.location;
  if (isTvPage(pathname, import.meta.env.BASE_URL) || boardFromSearch(search)) {
    countStep({ e: 'tv' });
  } else {
    countStep({
      e: 'visit',
      from: sourceOf(search, document.referrer),
      screen: screenOf(window.screen),
    });
  }
}
