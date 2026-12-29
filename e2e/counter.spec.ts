// SPDX-License-Identifier: AGPL-3.0-only
//
// The visitor counter from end to end (D-34): a tab counts each step once, a browser that asks not
// to be tracked sends nothing, and another website is refused. The stats page shows what the
// server holds once it has the password (D-39), fits a phone and passes the audit.
//
// Each test has an interface language of its own and expects its exact counts. That holds because
// the server starts empty and this file runs first, by its name. It also comes before the limit
// of 60 calls a minute, which the many pages of the other files can reach.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import {
  BOT_PEOPLE,
  DEV_PORTS,
  GIFT_WAYS,
  PLAYER_STEPS,
  SCREENS,
  SHARES,
  SOURCES,
  STAT_LEVELS,
  SUPPORT_SCREENS,
  UI_LANGS,
  statKey,
  type BotPeople,
  type PlayerStep,
  type StatEvent,
  type StatsSummary,
} from '../packages/shared/src/index.ts';
import { audit } from './a11y.ts';
import { tooWide } from './misfits.ts';

const STATS = `http://127.0.0.1:${DEV_PORTS.worker}/stats`;
/** The address of the game's pages here, which the server takes as their Origin. */
const OURS = `http://127.0.0.1:${DEV_PORTS.preview}`;
/** The stats password of the local room server: its line in `apps/worker/.dev.vars`. */
const PASSWORD =
  /^STATS_PASSWORD=["']?(.+?)["']?\s*$/m.exec(
    readFileSync(resolve(import.meta.dirname, '../apps/worker/.dev.vars'), 'utf8'),
  )?.[1] ?? '';
const PHONE = { width: 360, height: 640 };
const texts = (lang: string) =>
  JSON.parse(
    readFileSync(
      resolve(import.meta.dirname, `../apps/client/src/i18n/${lang.toLowerCase()}.json`),
      'utf8',
    ),
  );

test.use({ viewport: PHONE, screen: PHONE });

/** Everything the server has counted for one language, without the language in the names. */
async function counted(request: APIRequestContext, lang: string): Promise<Record<string, number>> {
  // Two days, in case midnight UTC passes during a test.
  const answer = await request.post(`${STATS}/summary?days=2`, {
    data: PASSWORD,
    headers: { origin: OURS, 'content-type': 'text/plain' },
  });
  expect(answer.status(), 'STATS_PASSWORD of apps/worker/.dev.vars opens the totals').toBe(200);
  const summary: StatsSummary = await answer.json();
  const sums: Record<string, number> = {};
  for (const counts of Object.values(summary.days))
    for (const [key, n] of Object.entries(counts)) {
      const [step, of, ...labels] = key.split('|');
      const name = [step, ...labels].join(' ');
      if (of === lang) sums[name] = (sums[name] ?? 0) + n;
    }
  return sums;
}

/** Collects what a page sends to the counter. */
function sentBy(page: Page): (string | null)[] {
  const sent: (string | null)[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url() === STATS) sent.push(r.postData());
  });
  return sent;
}

test('a tab counts one visit; a reload or another page of the game adds nothing', async ({
  page,
  request,
}) => {
  const yo = texts('yo');
  const sent = sentBy(page);
  await page.goto('./?lang=yo');
  await expect.poll(() => counted(request, 'yo')).toEqual({ 'visit direct phone': 1 });
  await page.reload();
  await expect(page.getByLabel(yo.home.name)).toBeVisible();
  await page.goto('./?room=BCDFG&lang=yo');
  await expect(page.getByLabel(yo.home.name)).toBeVisible();
  // The labels, and nothing else, left the browser.
  expect(sent.map((body) => JSON.parse(body ?? 'null'))).toEqual([
    { e: 'visit', lang: 'yo', from: 'direct', screen: 'phone' },
  ]);
  expect(await counted(request, 'yo')).toEqual({ 'visit direct phone': 1 });
});

test('a room, a game with a bot, a TV and a gift option count once each, by who made the room', async ({
  browser,
  request,
}) => {
  // In English, because the bots play with English words alone.
  const en = texts('en');
  const open = async () => (await browser.newContext()).newPage();
  const players: Page[] = [];
  let code = '';
  for (const [team, role] of [
    ['blue', 'hinter'],
    ['blue', 'guesser'],
    ['orange', 'hinter'],
  ] as const) {
    const page = await open();
    await page.goto(code ? `./?room=${code}&lang=en` : './?lang=en');
    await page.getByLabel(en.home.name).fill(`P${players.length}`);
    await page.getByRole('button', { name: code ? en.home.join : en.home.create }).click();
    await page.getByRole('button', { name: en.lobby.sit[team][role] }).click();
    await expect(page.getByTestId(`team-${team}`)).toContainText(`P${players.length}`);
    code ||= (await page.getByTestId('room-code').innerText()).trim();
    players.push(page);
  }
  const [host] = players as [Page];
  const tv = await open();
  await tv.goto(`./?room=${code}&view=board&lang=en`);
  // The bot guesses for Orange, whose Hinter is a person: it makes no move of its own here.
  await host.getByLabel(en.lobby.botLevel).selectOption('hard');
  await host.getByRole('button', { name: en.lobby.addBot }).click();
  await expect(host.getByTestId('team-orange')).toContainText(
    en.lobby.bot.replace('{{level}}', en.lobby.botLevels.hard),
  );
  await host.getByRole('button', { name: en.lobby.start }).click();
  for (const page of [...players, tv]) await expect(page.getByTestId('card')).toHaveCount(20);

  // One more person comes by the link: with no seat left, they only look on.
  const onlooker = await open();
  await onlooker.goto(`./?room=${code}&lang=en`);
  await onlooker.getByLabel(en.home.name).fill('P3');
  await onlooker.getByRole('button', { name: en.home.join }).click();
  await expect(onlooker.getByText(en.game.you.none)).toBeVisible();
  // They leave the running game, and so does one of the players.
  for (const page of [onlooker, players[1]!]) {
    await page.getByRole('button', { name: en.room.leave, exact: true }).click();
    await expect(page.getByLabel(en.home.name)).toBeVisible();
  }

  // Each step again, and a second gift option: nothing more counts.
  await host.reload();
  await expect(host.getByTestId('card')).toHaveCount(20);
  for (let i = 0; i < 2; i++) {
    await host.getByTestId('support-open').click();
    const sheet = host.getByRole('dialog', { name: en.support.title });
    await sheet.getByRole('button', { name: en.support.copyPayId }).click();
    await sheet.getByRole('button', { name: en.support.copyAddress }).click();
    await host.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
  }
  // The game with a bot counts once, and not again for those who joined (D-41). Its three players
  // count one by one, and the one who left too, but not who looked on (D-42).
  await expect
    .poll(() => counted(request, 'en'))
    .toEqual({
      'visit direct phone': 1,
      'visit invite phone': 3,
      tv: 1,
      'room created': 1,
      'room joined': 3,
      'game created': 1,
      'game joined': 3,
      'bots several hard': 1,
      'withbots several started': 3,
      'withbots several left': 1,
      'support game': 1,
      'gift payid': 1,
    });
  for (const page of [...players, onlooker, tv]) await page.context().close();
});

test('Support Author counts once a tab, by the screen it is first opened on (D-41)', async ({
  browser,
  page,
  request,
}) => {
  const id = texts('id');
  const sheet = (on: Page) => on.getByRole('dialog', { name: id.support.title });
  await page.goto('./?lang=id');
  await page.getByTestId('support-open').click();
  await expect(sheet(page)).toBeVisible();
  await page.keyboard.press('Escape');
  // Opened again, on another screen: nothing more counts.
  await page.getByRole('button', { name: id.credits.title }).click();
  await expect(page.getByRole('button', { name: id.credits.back })).toBeVisible();
  await page.getByTestId('support-open').click();
  await expect(sheet(page)).toBeVisible();
  // A phone that scanned the TV's QR code.
  const scanned = await (await browser.newContext()).newPage();
  await scanned.goto('./?lang=id#support');
  await expect(sheet(scanned)).toBeVisible();
  await expect
    .poll(() => counted(request, 'id'))
    .toEqual({ 'visit direct phone': 2, 'support home': 1, 'support qr': 1 });
  await scanned.context().close();
});

for (const wish of ['doNotTrack', 'globalPrivacyControl'] as const) {
  test(`with ${wish} on, nothing is sent and nothing is kept`, async ({ page, request }) => {
    await page.addInitScript((name) => {
      const value = name === 'doNotTrack' ? '1' : true;
      Object.defineProperty(Navigator.prototype, name, { configurable: true, get: () => value });
    }, wish);
    const sent = sentBy(page);
    await page.goto('./?lang=ta');
    await page.getByTestId('support-open').click();
    await expect(page.getByRole('dialog', { name: texts('ta').support.title })).toBeVisible();
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => sessionStorage.getItem('hintuition.counted'))).toBeNull();
    expect(await counted(request, 'ta')).toEqual({});
  });
}

test('only the game’s own pages can count, and only with the labels it knows', async ({
  request,
}) => {
  const visit: StatEvent = { e: 'visit', lang: 'bn', from: 'direct', screen: 'phone' };
  const ours = OURS;
  const post = async (data: object, origin?: string) =>
    (await request.post(STATS, { data, headers: origin ? { origin } : {} })).status();
  expect(await post(visit, 'https://example.com')).toBe(403);
  expect(await post(visit)).toBe(403);
  expect(await post({ ...visit, name: 'Ana' }, ours)).toBe(400);
  expect(await counted(request, 'bn')).toEqual({});
  expect(await post(visit, ours)).toBe(204);
  expect(await counted(request, 'bn')).toEqual({ 'visit direct phone': 1 });
});

/** Types a password into the stats page and sends it. */
async function unlock(page: Page, password: string) {
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Show the counts' }).click();
}

test('the stats page shows what the server holds to the password alone, and is no visit itself', async ({
  page,
  request,
}) => {
  await page.goto('./?lang=sw');
  await expect.poll(() => counted(request, 'sw')).toEqual({ 'visit direct phone': 1 });
  const fresh = await page.context().newPage();
  const sent = sentBy(fresh);
  const asked: string[] = [];
  fresh.on('request', (r) => {
    if (r.url().startsWith(`${STATS}/summary`)) asked.push(r.method());
  });
  await fresh.goto('./stats/');

  // Nothing is fetched or shown before a password, and nothing for a wrong one.
  await expect(fresh.getByRole('status')).toHaveText('Type the password to see the counts.');
  await expect(fresh.getByLabel('Password')).toBeFocused();
  await expect(fresh.getByRole('group', { name: 'Period' })).toBeHidden();
  expect(asked).toEqual([]);
  expect(await audit(fresh, 'Stats, shut')).toEqual([]);
  expect(await tooWide(fresh)).toEqual([]);
  await unlock(fresh, `${PASSWORD}?`);
  await expect(fresh.getByRole('status')).toHaveText('That password is not right.');
  await expect(fresh.locator('#stats-root')).toBeEmpty();
  expect(
    (await request.get(`${STATS}/summary?days=2`, { headers: { origin: OURS } })).status(),
  ).toBe(405);

  await unlock(fresh, PASSWORD);
  const row = fresh.getByRole('table', { name: 'Languages' }).getByRole('row', { name: 'Swahili' });
  await expect(row.getByRole('cell').first()).toHaveText('1');
  await expect(fresh.getByLabel('Password')).toBeHidden();
  await expect(fresh.getByRole('group', { name: 'Period' })).toBeVisible();
  expect(asked).toEqual(['POST', 'POST']);
  await expect(fresh.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  expect(sent).toEqual([]);
});

/** A busy year: every label, and numbers as wide as the daily limit allows. */
function busy(days: number, perDay = 1): StatsSummary {
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  const events: StatEvent[] = UI_LANGS.flatMap(({ code: lang }): StatEvent[] => [
    ...SOURCES.flatMap((from) =>
      SCREENS.map((screen): StatEvent => ({ e: 'visit', lang, from, screen })),
    ),
    { e: 'tv', lang },
    { e: 'room', lang, role: 'created' },
    { e: 'room', lang, role: 'joined' },
    { e: 'game', lang, role: 'created' },
    { e: 'support', lang },
    ...SUPPORT_SCREENS.map((at): StatEvent => ({ e: 'support', lang, at })),
    ...BOT_PEOPLE.flatMap((people) =>
      STAT_LEVELS.map((level): StatEvent => ({ e: 'bots', lang, people, level })),
    ),
    ...BOT_PEOPLE.flatMap((people) =>
      PLAYER_STEPS.map((did): StatEvent => ({ e: 'withbots', lang, people, did })),
    ),
    ...SHARES.map((what): StatEvent => ({ e: 'share', lang, what })),
    ...GIFT_WAYS.map((way): StatEvent => ({ e: 'gift', lang, way })),
  ]);
  const counts = Object.fromEntries(events.map((event, i) => [statKey(event), perDay + (i % 7)]));
  const codes = [
    'AU',
    'IL',
    'UA',
    'BA',
    'VC',
    'GS',
    'FK',
    'US',
    'IN',
    'BR',
    'MT',
    'KZ',
    'CD',
    'ZZ',
  ];
  return {
    from: day(days - 1),
    to: day(0),
    since: day(days - 1),
    days: Object.fromEntries(Array.from({ length: days }, (_, ago) => [day(ago), counts])),
    countries: Object.fromEntries(codes.map((code, i) => [code, Math.ceil(600_000 / 3 ** i)])),
    full: true,
  };
}

/**
 * Opens the stats page on made-up numbers, the answer for `slow` days half a second late. The
 * made-up server takes any password.
 */
async function openStats(
  page: Page,
  query = '',
  slow = 0,
  answer: (days: number) => StatsSummary = (days) => busy(days, 20),
) {
  await page.route(`${STATS}/summary?*`, async (route) => {
    const days = Number(new URL(route.request().url()).searchParams.get('days'));
    if (days === slow) await new Promise((done) => setTimeout(done, 500));
    await route.fulfill({
      json: answer(days),
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  await page.goto(`./stats/${query}`);
  await unlock(page, 'any');
}
const status = (page: Page) => page.getByRole('status');

test('the stats page fits a phone and a computer and passes the audit', async ({ page }) => {
  const problems: string[] = [];
  await openStats(page, '?days=365');
  await expect(status(page)).toContainText('365 days');
  for (const more of await page.locator('summary').all()) await more.click();
  const countries = page.getByRole('table', { name: 'More countries' });
  await expect(countries.getByRole('row', { name: 'Not known' })).toBeVisible();
  for (const size of [PHONE, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    // The chart is redrawn at the new width.
    await expect
      .poll(() => page.locator('.plot svg').evaluate((svg) => svg.getBoundingClientRect().width))
      .toBe(await page.locator('.plot').evaluate((plot) => Math.floor(plot.clientWidth)));
    problems.push(...(await audit(page, `Stats at ${size.width} px`)), ...(await tooWide(page)));
  }
  expect(problems).toEqual([]);
});

test('the stats page tells how many players started, finished and left a game with bots (D-42)', async ({
  page,
}) => {
  const count = (people: BotPeople, did: PlayerStep, n: number) =>
    [statKey({ e: 'withbots', lang: 'en', people, did }), n] as const;
  const counts = Object.fromEntries([
    count('one', 'started', 7),
    count('one', 'finished', 3),
    count('one', 'left', 2),
    count('several', 'started', 6),
    count('several', 'finished', 6),
  ]);
  await openStats(page, '', 0, (days) => {
    const summary = busy(days);
    return { ...summary, days: { [summary.to]: counts } };
  });
  const table = page.getByRole('table', { name: 'Players in games with bots' });
  await expect(table.getByRole('columnheader')).toHaveText([
    'Players who',
    'Alone',
    'With others',
    'All',
  ]);
  await expect(table.getByRole('rowheader')).toHaveText(['Started', 'Finished', 'Left']);
  await expect(table.getByRole('cell')).toHaveText(['7', '6', '13', '3', '6', '9', '2', '0', '2']);
});

test('the daily chart reads out a day by pointer and by key, and the map a country', async ({
  page,
}) => {
  await openStats(page);
  const chart = page.getByRole('slider', { name: 'Day' });
  const tip = chart.locator('.tip');
  await expect(tip).toBeHidden();
  await chart.focus();
  await expect(tip).toBeVisible();
  await expect(chart).toHaveAttribute('aria-valuenow', '30');
  await page.keyboard.press('ArrowLeft');
  await expect(chart).toHaveAttribute('aria-valuenow', '29');
  await page.keyboard.press('Home');
  await expect(chart).toHaveAttribute('aria-valuenow', '1');
  await expect(chart).toHaveAttribute('aria-valuetext', /^\w{3}, .+: Visits [\d,]+, Played \d+$/);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();

  const { width } = (await chart.boundingBox())!;
  await chart.hover({ position: { x: width / 2, y: 40 } });
  await expect(tip).toContainText('Played');
  expect(await tooWide(page)).toEqual([]);

  const map = page.locator('.map');
  await map.locator('[data-code=AU]').first().hover();
  await expect(map.locator('.tip')).toHaveText(/^Australia600,000 visits$/);
  expect(await tooWide(page)).toEqual([]);
});

test('a period is kept in the address, and a late answer never replaces a newer one', async ({
  page,
}) => {
  await openStats(page, '', 90);
  await expect(status(page)).toContainText(': 30 days');
  // The periods come with the first numbers; then a slow choice is followed by a quick one.
  await page.getByRole('button', { name: '90 days' }).click();
  const week = page.getByRole('button', { name: '7 days' });
  await week.click();
  await expect(status(page)).toContainText(': 7 days');
  await page.waitForTimeout(700); // the answer for 90 days has come by now
  await expect(status(page)).toContainText(': 7 days');
  await expect(week).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\/stats\/\?days=7$/);
  // The page keeps the password nowhere, so a reload asks for it again.
  await page.reload();
  await expect(status(page)).toHaveText('Type the password to see the counts.');
  await unlock(page, 'any');
  await expect(status(page)).toContainText(': 7 days');

  // When the numbers cannot be had, the page says so and shows none.
  await page.unroute(`${STATS}/summary?*`);
  await page.route(`${STATS}/summary?*`, (route) => route.abort());
  await page.getByRole('button', { name: '90 days' }).click();
  await expect(status(page)).toContainText('could not be loaded');
  await expect(page.locator('#stats-root')).toBeEmpty();
});
