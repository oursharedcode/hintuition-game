// SPDX-License-Identifier: AGPL-3.0-only
//
// Draws the stats page (D-34) from a summary: plain DOM without React, so the page stays small.
// Every text goes in as text, never as HTML. The colours are in stats.css.

import type {
  BotPeople,
  GiftWay,
  PlayerStep,
  Screen,
  Shareable,
  Source,
  StatsSummary,
  SupportScreen,
} from '@hintuition/shared';
import {
  NOT_KNOWN,
  axisTop,
  countryRows,
  daily,
  drawnDays,
  daysBetween,
  rowsOf,
  share,
  spread,
  tint,
  total,
  totalsBy,
  type Match,
  type Row,
} from './data.ts';
import { DOTS, MAP_HEIGHT, MAP_WIDTH, OUTLINE, SHAPES } from './worldMap.ts';

type Child = Node | string | null;

function h(tag: string, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElement {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  element.append(...children.filter((child) => child !== null));
  return element;
}

function svg(
  tag: string,
  attrs: Record<string, string | number> = {},
  ...children: (Node | string)[]
): SVGElement {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, String(value));
  element.append(...children);
  return element;
}

const numbers = new Intl.NumberFormat('en');
const num = (n: number): string => numbers.format(n);
const percent = new Intl.NumberFormat('en', { style: 'percent' });
const pct = (part: number | null): string => {
  if (part === null) return '—';
  return part > 0 && part < 0.005 ? '<1%' : percent.format(part);
};
const visitsText = (n: number): string => `${num(n)} ${n === 1 ? 'visit' : 'visits'}`;

const dateFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
  return (day: string): string => format.format(new Date(`${day}T00:00:00Z`));
};
const shortDate = dateFormat({ day: 'numeric', month: 'short' });
const fullDate = dateFormat({ day: 'numeric', month: 'short', year: 'numeric' });
const weekDate = dateFormat({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

const SOURCE_NAMES: Record<Source, string> = {
  direct: 'Direct: typed, bookmarked or from an app',
  invite: 'A room’s link or QR code',
  search: 'Search engines',
  social: 'Social networks and messengers',
  oursharedcode: 'oursharedcode.com',
  games: 'The author’s other games',
  other: 'Other websites',
};
const SCREEN_NAMES: Record<Screen, string> = {
  phone: 'Phone-sized screen',
  larger: 'Larger screen',
};
const GIFT_NAMES: Record<GiftWay, string> = {
  payid: 'PayID',
  sponsors: 'GitHub Sponsors',
  lightning: 'Lightning',
  kofi: 'Ko-fi',
  paypal: 'PayPal',
};

/** `unknown` is for the openings counted before the screen was (D-41). */
const SUPPORT_NAMES: Record<SupportScreen | 'unknown', string> = {
  home: 'Home',
  lobby: 'A room before its game',
  game: 'During a game',
  over: 'After a game',
  credits: 'Credits',
  qr: 'By the TV’s QR code',
  unknown: 'Screen not known',
};
const SHARE_NAMES: Record<Shareable, string> = {
  room: 'A room’s link',
  game: 'The game, after a game',
};
const BOT_PEOPLE_NAMES: Record<BotPeople, string> = {
  one: 'One person',
  several: 'Several people',
};
const PLAYER_STEP_NAMES: Record<PlayerStep, string> = {
  started: 'Started',
  finished: 'Finished',
  left: 'Left',
};

/** An English name for a language or a country, or its code where the browser has no name. */
function namesOf(type: 'language' | 'region'): (code: string) => string {
  const names = new Intl.DisplayNames(['en'], { type });
  return (code) => {
    try {
      return names.of(code) ?? code;
    } catch {
      return code; // not a code at all
    }
  };
}
const languageName = namesOf('language');
const regionName = namesOf('region');
const countryName = (code: string): string => (code === NOT_KNOWN ? 'Not known' : regionName(code));

/** The line above the numbers: which days they cover. */
export function periodText({ from, to, since }: StatsSummary): string {
  const days = daysBetween(from, to).length;
  const began =
    since === null
      ? ' Nothing has been counted yet.'
      : since > from
        ? ` Counting began on ${fullDate(since)}.`
        : '';
  return `${fullDate(from)} to ${fullDate(to)}: ${days} days, each from midnight UTC.${began}`;
}

const section = (title: string, ...content: Child[]): HTMLElement =>
  h('section', {}, h('h2', {}, title), ...content);

const note = (text: string): HTMLElement => h('p', { class: 'note' }, text);

function tiles(items: readonly (readonly [name: string, value: string])[]): HTMLElement {
  return h(
    'dl',
    { class: 'tiles' },
    ...items.map(([name, value]) => h('div', {}, h('dt', {}, name), h('dd', {}, value))),
  );
}

/** A table whose first column names the row and whose other columns are numbers. */
function table(
  name: string,
  head: readonly string[],
  body: readonly (readonly string[])[],
): HTMLElement {
  if (body.length === 0) return note('Nothing counted in this period.');
  return h(
    'table',
    { 'aria-label': name },
    h('thead', {}, h('tr', {}, ...head.map((text) => h('th', { scope: 'col' }, text)))),
    h(
      'tbody',
      {},
      ...body.map(([first = '', ...cells]) =>
        h('tr', {}, h('th', { scope: 'row' }, first), ...cells.map((cell) => h('td', {}, cell))),
      ),
    ),
  );
}

/** A section that splits a step by one label: each value's count and its share of them all. */
function shareSection(
  title: string,
  head: string,
  sums: ReadonlyMap<string, number>,
  names: Record<string, string>,
): HTMLElement {
  const whole = [...sums.values()].reduce((sum, n) => sum + n, 0);
  const body = [...sums].map(([key, n]) => [names[key] ?? key, num(n), pct(share(n, whole))]);
  return section(title, table(title, [head, 'Visits', 'Share'], body));
}

/** Where Support Author was opened. The openings that have no screen come last. */
function supportSection(rows: readonly Row[]): HTMLElement {
  const sums = totalsBy(rows, { e: 'support' }, 'at');
  const known = [...sums.values()].reduce((sum, n) => sum + n, 0);
  const rest = total(rows, { e: 'support' }) - known;
  if (rest > 0) sums.set('unknown', rest);
  return shareSection('Support Author opened on', 'Screen', sums, SUPPORT_NAMES);
}

/** The players in games with bots: how many started, finished and left one (D-42). */
function playerSection(rows: readonly Row[]): HTMLElement {
  const title = 'Players in games with bots';
  const count = (match: Match) => total(rows, { e: 'withbots', ...match });
  const body = Object.entries(PLAYER_STEP_NAMES).map(([did, name]) => [
    name,
    num(count({ did, people: 'one' })),
    num(count({ did, people: 'several' })),
    num(count({ did })),
  ]);
  return section(
    title,
    table(title, ['Players who', 'Alone', 'With others', 'All'], count({}) > 0 ? body : []),
    note(
      'Each player’s own tab counts, once alone and once with others. “Left” is a tap on Leave before the end. Whoever closes the page is in neither “Finished” nor “Left”, and after two games one player can be in both.',
    ),
  );
}

/** The rooms that played with bots: how many people were beside them, at each level (D-41). */
function botSection(rows: readonly Row[]): HTMLElement {
  const title = 'Rooms with bots';
  const body = Object.entries(BOT_PEOPLE_NAMES).flatMap(([people, name]) => {
    const counts = ['easy', 'normal', 'hard'].map((level) =>
      total(rows, { e: 'bots', people, level }),
    );
    return counts.some((n) => n > 0) ? [[name, ...counts.map(num)]] : [];
  });
  return section(
    title,
    table(title, ['Beside the bots', 'Easy', 'Normal', 'Hard'], body),
    note('Counted by the tab that made the room, once for one person and once for several.'),
  );
}

/** Each step as a bar, its length the share of all visits that got there. */
function steps(items: readonly (readonly [name: string, count: number])[]): HTMLElement {
  const visits = items[0]?.[1] ?? 0;
  return h(
    'ol',
    { class: 'steps' },
    ...items.map(([name, count]) => {
      const part = share(count, visits);
      const bar = h('div', { class: 'bar', 'aria-hidden': 'true' }, h('div'));
      bar.style.setProperty('--part', String(Math.min(1, part ?? 0)));
      return h(
        'li',
        {},
        h('span', {}, name),
        h('span', {}, h('b', {}, num(count)), part === null ? null : ` · ${pct(part)}`),
        bar,
      );
    }),
  );
}

interface Line {
  name: string;
  /** The class that gives it its colour. */
  kind: 'visits' | 'played';
  values: readonly number[];
}

const swatch = (kind: Line['kind']): HTMLElement =>
  h('span', { class: `swatch ${kind}`, 'aria-hidden': 'true' });

const HEIGHT = 230;
const ABOVE = 10;
const BELOW = 26;
/** Room after the last day for the lines' names. */
const RIGHT = 54;

/**
 * The daily lines, drawn at the width the page gives them, so the text keeps its size on a phone.
 * A pointer or the arrow keys pick a day, and one box then reads out every line of that day.
 */
function dailyChart(days: readonly string[], lines: readonly Line[]): HTMLElement {
  const last = days.length - 1;
  const top = axisTop(Math.max(0, ...lines.flatMap((line) => line.values)));
  const left = 14 + 7 * num(top).length;
  let width = 0;
  let at = last;

  const x = (i: number): number => left + (last > 0 ? i / last : 0.5) * (width - left - RIGHT);
  const y = (n: number): number => ABOVE + (1 - n / top) * (HEIGHT - ABOVE - BELOW);
  const valueAt = (line: Line, i: number): number => line.values[i] ?? 0;
  const dot = (line: Line, i: number, r: number): SVGElement =>
    svg('circle', { class: line.kind, cx: x(i), cy: y(valueAt(line, i)), r });

  const graph = svg('svg', { height: HEIGHT, 'aria-hidden': 'true' });
  const cross = svg('g', { class: 'cross' });
  const tip = h('div', { class: 'tip', 'aria-hidden': 'true', hidden: '' });
  const plot = h(
    'div',
    {
      class: 'plot',
      role: 'slider',
      tabindex: '0',
      'aria-label': 'Day',
      'aria-valuemin': '1',
      'aria-valuemax': String(days.length),
    },
    graph,
    tip,
  );

  /** Where each line's name goes: beside its last day, or a line's height apart if they meet. */
  function nameHeights(): Map<Line, number> {
    const ends = [...lines]
      .reverse()
      .map((line) => ({ line, at: y(valueAt(line, last)) }))
      .sort((a, b) => b.at - a.at);
    let floor = HEIGHT - BELOW;
    return new Map(
      ends.map((end) => {
        const height = Math.min(end.at, floor);
        floor = height - 15;
        return [end.line, height];
      }),
    );
  }

  function draw(): void {
    graph.setAttribute('width', String(width));
    const parts: SVGElement[] = [];
    for (const n of [0, top / 2, top]) {
      parts.push(
        svg('line', {
          class: n ? 'grid' : 'base',
          x1: left,
          x2: width - RIGHT,
          y1: y(n),
          y2: y(n),
        }),
        svg('text', { x: left - 8, y: y(n) + 4, 'text-anchor': 'end' }, num(n)),
      );
    }
    for (const i of spread(days.length, width < 480 ? 3 : 5)) {
      const anchor = last === 0 ? 'middle' : i === 0 ? 'start' : i === last ? 'end' : 'middle';
      parts.push(
        svg('text', { x: x(i), y: HEIGHT - 6, 'text-anchor': anchor }, shortDate(days[i] ?? '')),
      );
    }
    const heights = nameHeights();
    const roomy = last > 0 && (width - left - RIGHT) / last >= 24;
    // The first line is drawn last, so that it lies on top where the two meet.
    for (const line of [...lines].reverse()) {
      const points = line.values.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' ');
      parts.push(svg('polyline', { class: line.kind, points }));
      if (roomy) for (let i = 0; i < last; i++) parts.push(dot(line, i, 4));
      parts.push(
        dot(line, last, 4),
        svg('text', { x: x(last) + 10, y: (heights.get(line) ?? 0) + 4 }, line.name),
      );
    }
    graph.replaceChildren(...parts, cross);
  }

  function read(): void {
    const day = days[at] ?? '';
    plot.setAttribute('aria-valuenow', String(at + 1));
    plot.setAttribute(
      'aria-valuetext',
      `${weekDate(day)}: ${lines.map((line) => `${line.name} ${num(valueAt(line, at))}`).join(', ')}`,
    );
  }

  function show(i: number): void {
    at = Math.max(0, Math.min(last, i));
    read();
    cross.replaceChildren(
      svg('line', { x1: x(at), x2: x(at), y1: ABOVE, y2: HEIGHT - BELOW }),
      ...[...lines].reverse().map((line) => dot(line, at, 5)),
    );
    tip.replaceChildren(
      h('strong', {}, weekDate(days[at] ?? '')),
      ...lines.map((line) =>
        h('span', {}, swatch(line.kind), h('b', {}, num(valueAt(line, at))), ` ${line.name}`),
      ),
    );
    const onTheRight = x(at) > width / 2;
    tip.style.left = onTheRight ? 'auto' : `${x(at) + 12}px`;
    tip.style.right = onTheRight ? `${width - x(at) + 12}px` : 'auto';
    tip.hidden = false;
  }

  function hide(): void {
    cross.replaceChildren();
    tip.hidden = true;
  }

  const point = (event: PointerEvent): void => {
    const from = graph.getBoundingClientRect().left + left;
    show(Math.round(((event.clientX - from) / (width - left - RIGHT)) * last));
  };
  plot.addEventListener('pointerdown', point);
  plot.addEventListener('pointermove', point);
  // A finger that lifts leaves the day it picked on show; a scroll that takes over does not.
  plot.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') hide();
  });
  plot.addEventListener('pointercancel', hide);
  plot.addEventListener('focus', () => {
    if (tip.hidden) show(at);
  });
  plot.addEventListener('blur', hide);
  plot.addEventListener('keydown', (event) => {
    const to: Record<string, number> = {
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      PageDown: at - 7,
      PageUp: at + 7,
      Home: 0,
      End: last,
    };
    const next = to[event.key];
    if (event.key === 'Escape') hide();
    if (next === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    show(next);
  });

  read();
  new ResizeObserver(([entry]) => {
    const now = Math.floor(entry?.contentRect.width ?? 0);
    if (now === 0 || now === width) return;
    width = now;
    draw();
    if (!tip.hidden) show(at);
  }).observe(plot);

  return h(
    'div',
    {},
    h('ul', { class: 'legend' }, ...lines.map((line) => h('li', {}, swatch(line.kind), line.name))),
    plot,
    h(
      'details',
      {},
      h('summary', {}, 'The numbers by day'),
      table(
        'The numbers by day',
        ['Day', ...lines.map((line) => line.name)],
        days
          .map((day, i) => [weekDate(day), ...lines.map((line) => num(valueAt(line, i)))])
          .reverse(),
      ),
    ),
  );
}

/** The world, each country the bluer the more visits it has. The table under it has the numbers. */
function worldMap(countries: readonly (readonly [string, number])[]): HTMLElement {
  const visits = new Map(countries);
  const most = Math.max(0, ...countries.filter(([code]) => code !== NOT_KNOWN).map(([, n]) => n));
  const place = (code: string, d: string, kind: string): SVGElement => {
    const n = visits.get(code) ?? 0;
    const shape = svg('path', { class: n ? `${kind} visited` : kind, d, 'data-code': code });
    if (n) shape.style.setProperty('--tint', `${tint(n, most)}%`);
    return shape;
  };
  // A country too small to see gets a dot as well, once it has a visit: a line of no length with
  // round ends, because a circle would shrink with the map on a phone.
  const dots = Object.entries(DOTS).filter(([code]) => visits.has(code));
  const map = svg(
    'svg',
    {
      viewBox: `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`,
      role: 'img',
      'aria-label': 'World map of the visits. The table below it has the numbers.',
    },
    svg('path', { class: 'globe', d: OUTLINE }),
    ...Object.entries(SHAPES).map(([code, d]) => place(code, d, 'land')),
    ...dots.map(([code, [cx, cy]]) => place(code, `M${cx} ${cy}h.01`, 'dot')),
  );

  const tip = h('div', { class: 'tip', 'aria-hidden': 'true', hidden: '' });
  const box = h('div', { class: 'map' }, map, tip);
  const show = (event: PointerEvent): void => {
    const code = (event.target as Element).getAttribute('data-code');
    tip.hidden = code === null;
    if (code === null) return;
    tip.replaceChildren(
      h('strong', {}, countryName(code)),
      h('span', {}, visitsText(visits.get(code) ?? 0)),
    );
    const area = box.getBoundingClientRect();
    const x = event.clientX - area.left - tip.offsetWidth / 2;
    const above = event.clientY - area.top - tip.offsetHeight - 14;
    tip.style.left = `${Math.max(0, Math.min(area.width - tip.offsetWidth, x))}px`;
    tip.style.top = `${above >= 0 ? above : event.clientY - area.top + 20}px`;
  };
  map.addEventListener('pointerdown', show);
  map.addEventListener('pointermove', show);
  map.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') tip.hidden = true;
  });

  const key = (kind: string): HTMLElement => h('span', { class: `key ${kind}` });
  return h(
    'div',
    {},
    box,
    h(
      'ul',
      { class: 'legend' },
      h('li', {}, key('none'), 'No visits'),
      most === 1 ? h('li', {}, key('full'), '1 visit') : null,
      most > 1 ? h('li', {}, '1', key('scale'), visitsText(most)) : null,
    ),
  );
}

/** Rows shown before the rest of the countries is folded away. */
const TOP_COUNTRIES = 10;

function countrySection(summary: StatsSummary): HTMLElement {
  const title = 'Visits by country';
  const countries = countryRows(summary);
  const whole = countries.reduce((sum, [, n]) => sum + n, 0);
  const rows = countries.map(([code, n]) => [countryName(code), num(n), pct(share(n, whole))]);
  const head = ['Country', 'Visits', 'Share'];
  const more = rows.length - TOP_COUNTRIES;
  return section(
    title,
    worldMap(countries),
    table(title, head, rows.slice(0, TOP_COUNTRIES)),
    more > 0
      ? h(
          'details',
          {},
          h('summary', {}, more === 1 ? 'One more country' : `${more} more countries`),
          table('More countries', head, rows.slice(TOP_COUNTRIES)),
        )
      : null,
    note(
      'Cloudflare, which runs the game’s server, names the country. It is counted apart from everything else on this page. Map: Natural Earth.',
    ),
  );
}

function languageTable(rows: readonly Row[], visits: number): HTMLElement {
  const opened = totalsBy(rows, { e: 'visit' }, 'lang');
  const played = totalsBy(rows, { e: 'game' }, 'lang');
  // A language can have a game and no visit, if the tab was opened before the period.
  const langs = new Set([...opened.keys(), ...played.keys()]);
  return table(
    'Languages',
    ['Language', 'Visits', 'Share', 'Played'],
    [...langs].map((lang) => {
      const n = opened.get(lang) ?? 0;
      return [languageName(lang), num(n), pct(share(n, visits)), num(played.get(lang) ?? 0)];
    }),
  );
}

const howItWorks = (): HTMLElement =>
  section(
    'How the counting works',
    h(
      'ul',
      { class: 'rules' },
      ...[
        'A visit is one browser tab, not one person. Reloading the page adds nothing, and each later step counts once per visit.',
        'Browsers that ask not to be tracked (Do Not Track or Global Privacy Control) are not counted, and neither are search engines’ crawlers.',
        'The game keeps one number per day for each combination of labels, such as the step, the language, the kind of website the visit came from, the size of the screen or the level of the bots. There are no cookies, no internet addresses and nothing that tells one visitor from another.',
        'After 10,000 steps in one day the counting stops until midnight UTC. Days older than 400 days are deleted.',
      ].map((text) => h('li', {}, text)),
      h(
        'li',
        {},
        'The ',
        h('a', { href: 'https://www.oursharedcode.com/privacy/#hintuition' }, 'privacy page'),
        ' has the details.',
      ),
    ),
  );

/** Everything under the period buttons. */
export function renderStats(summary: StatsSummary): HTMLElement[] {
  const rows = rowsOf(summary);
  const days = drawnDays(summary);
  const visits = total(rows, { e: 'visit' });
  const made = total(rows, { e: 'room', role: 'created' });
  const madeAndPlayed = total(rows, { e: 'game', role: 'created' });
  return [
    ...(summary.full
      ? [
          h(
            'p',
            { class: 'notice' },
            'Today reached the counter’s daily limit, so today’s numbers are too low. Counting goes on at midnight UTC.',
          ),
        ]
      : []),
    tiles([
      ['Visits', num(visits)],
      ['Rooms made', num(made)],
      [
        made ? `Rooms that played: ${pct(madeAndPlayed / made)}` : 'Rooms that played',
        num(madeAndPlayed),
      ],
      ['TV and Board screens', num(total(rows, { e: 'tv' }))],
    ]),
    section(
      'Visits by day',
      dailyChart(days, [
        { name: 'Visits', kind: 'visits', values: daily(rows, { e: 'visit' }, days) },
        { name: 'Played', kind: 'played', values: daily(rows, { e: 'game' }, days) },
      ]),
      note('“Played” is a visit that got as far as a game. The last day is today, so far.'),
    ),
    section(
      'How far a visit gets',
      steps([
        ['Opened the game', visits],
        ['Got into a room', total(rows, { e: 'room' })],
        ['Played', total(rows, { e: 'game' })],
        ['Opened Support Author', total(rows, { e: 'support' })],
        ['Used a gift option', total(rows, { e: 'gift' })],
      ]),
      note('The shares are of all visits. A gift option used is a tap, not a gift received.'),
    ),
    countrySection(summary),
    h(
      'div',
      { class: 'pair' },
      h(
        'div',
        {},
        shareSection(
          'Where visits come from',
          'From',
          totalsBy(rows, { e: 'visit' }, 'from'),
          SOURCE_NAMES,
        ),
        shareSection('Screens', 'Screen', totalsBy(rows, { e: 'visit' }, 'screen'), SCREEN_NAMES),
        playerSection(rows),
        botSection(rows),
        supportSection(rows),
        shareSection('Gift options', 'Option', totalsBy(rows, { e: 'gift' }, 'way'), GIFT_NAMES),
        shareSection('Share taps', 'Button', totalsBy(rows, { e: 'share' }, 'what'), SHARE_NAMES),
      ),
      section('Languages', languageTable(rows, visits)),
    ),
    howItWorks(),
  ];
}
