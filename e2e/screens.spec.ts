// SPDX-License-Identifier: AGPL-3.0-only
//
// The screens outside a room, Home with its How to play box and Credits, pass the accessibility
// audit on a phone, and keyboard focus is visible and moves through Home in reading order
// (HN-UI-5). The box's screenshots load only when it is scrolled to them (HN-NFR-1). Practice with
// bots starts from Home (HN-ROOM-4), and that solo game is played to its end (HN-NFR-4, T-6.8).
// Where the game cannot run, the page tells about it in words, and a chat finds its picture (D-43).

import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { audit } from './a11y.ts';
import { misfits, tooWide } from './misfits.ts';
import { expectAims, followGame, playToEnd } from './play.ts';

const LOCALE_DIR = resolve(import.meta.dirname, '../apps/client/src/i18n');
const locale = (code: string) =>
  JSON.parse(readFileSync(resolve(LOCALE_DIR, `${code}.json`), 'utf8'));
const en = locale('en');
const ru = locale('ru');
const he = locale('he');
/** The public repo, as the root package.json names it. */
const SOURCE: string = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../package.json'), 'utf8'),
).repository.url.replace(/\.git$/, '');

/** Every interface language with a text file: a new file is checked without a line here. */
const TRANSLATED = readdirSync(LOCALE_DIR)
  .filter((name) => name.endsWith('.json') && name !== 'en.json')
  .map((name) => name.slice(0, -'.json'.length));

test.use({ viewport: { width: 360, height: 640 } });

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the game’s page and the TV page tell what the game is, and a chat finds its picture (D-43)', async ({
    page,
  }) => {
    for (const path of ['./tv/', './']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: 'The rules' })).toBeVisible();
      // The text names the game's own buttons.
      await expect(page.getByText(en.home.create)).toBeVisible();
      await expect(page.getByText(en.home.practice)).toBeVisible();
      await expect(page.getByText(en.tv.open)).toBeVisible();
      expect(await tooWide(page), path).toEqual([]);
      // Search engines list the game (D-16), but not its second address for a TV.
      const robots = page.locator('meta[name="robots"][content="noindex"]');
      await expect(robots, path).toHaveCount(path === './' ? 0 : 1);
    }

    const tag = (name: string) =>
      page.locator(`meta[property="og:${name}"]`).getAttribute('content');
    const live = 'https://www.oursharedcode.com/hintuition/';
    const address = (await tag('image')) ?? '';
    expect(address.startsWith(live), address).toBe(true);
    const picture = await (await page.request.get(address.replace(live, './'))).body();
    const { format, width, height } = await sharp(picture).metadata();
    expect([`image/${format}`, `${width}`, `${height}`]).toEqual([
      await tag('image:type'),
      await tag('image:width'),
      await tag('image:height'),
    ]);
    // WhatsApp may leave out a heavier one.
    expect(picture.length).toBeLessThan(300_000);
    // With either of these a shared room's link could lose its room.
    await expect(page.locator('link[rel="canonical"], meta[property="og:url"]')).toHaveCount(0);
  });
});

test.describe('in a Russian browser', () => {
  test.use({ locale: 'ru-RU' });

  test('the English words for readers without JavaScript never show, even on a slow line (D-43)', async ({
    page,
  }) => {
    let arrive = () => {};
    const slow = new Promise<void>((resolve) => (arrive = resolve));
    await page.route('**/assets/index-*.js', async (route) => {
      await slow;
      await route.continue();
    });
    await page.goto('./', { waitUntil: 'commit' });
    const words = page.locator('#about');
    await expect(words).toBeAttached();
    await expect(words).toBeHidden({ timeout: 1000 });
    arrive();
    await expect(page.getByLabel(ru.home.name)).toBeVisible();
    await expect(words).toHaveCount(0);
  });

  test('Home opens in Russian, with Russian pictures, and passes the audit', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByLabel(ru.home.name)).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    const image = page.getByTestId('howto').locator('img').first();
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute('src', /\/howto\/ru\/\w+\.webp$/);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(Number(await image.getAttribute('width')));
    expect(await audit(page, 'Russian Home')).toEqual([]);
  });

  test('a picked language is kept, and a join link’s language comes first (D-19)', async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByLabel(ru.home.language).selectOption('en');
    await expect(page.getByLabel(en.home.name)).toBeVisible();
    await page.reload();
    await expect(page.getByLabel(en.home.name)).toBeVisible();
    await page.goto('./?room=BCDFG&lang=ru');
    await expect(page.getByLabel(ru.home.name)).toBeVisible();
  });

  test('a Russian host’s room starts with the Russian words, which the bots understand and say; only an unchecked list is marked beta', async ({
    page,
  }) => {
    // The bots take their time, as people do (HN-BOT-5).
    test.setTimeout(300_000);
    const leaks: string[] = [];
    const game = followGame(page, 'the Russian host', leaks);
    // The Hinter's nudge (D-52) is a file of its own, which a screen in Russian fetches once a
    // game is on; its picture and its line come later still (HN-NFR-1).
    const nudgeFiles: string[] = [];
    page.on('response', (r) => {
      const file = /\/(NudgeShow|sound\/[\w.]+)/.exec(r.url());
      if (file) nudgeFiles.push(`${r.status()} ${file[1]}`);
    });
    await page.goto('./');
    await page.getByLabel(ru.home.name).fill('Аня');
    await page.getByRole('button', { name: ru.home.create }).click();
    // A screen in Russian may sound, so it has the sound button with no Christmas (D-52).
    await expect(page.getByTestId('sound')).toBeVisible();
    const words = page.getByLabel(ru.lobby.wordLang);
    const improve = page.getByRole('link', { name: ru.lobby.improveList });
    await expect(words).toHaveValue('ru');
    await expect(words.locator('option:checked')).toHaveText('Русский');
    await expect(improve).toHaveCount(0);
    // Bots play with Russian words (T-7.3): each empty seat offers one.
    const addBot = page.getByRole('button', { name: ru.lobby.addBot });
    const noBots = page.getByTestId('no-bots');
    await expect(addBot).toHaveCount(4);
    await expect(noBots).toHaveCount(0);
    await words.selectOption('uk');
    await expect(words.locator('option:checked')).toHaveText(`Українська (${ru.lobby.beta})`);
    await expect(improve).toBeVisible();

    // Ukrainian words have no bots so far: the host is told which words have, and then no seat
    // offers a bot.
    await expect(noBots).toHaveText(
      ru.lobby.error['no-bots'].replace('{{langs}}', 'English, Русский'),
    );
    await expect(addBot).toHaveCount(0);
    await words.selectOption('en');
    await expect(addBot).toHaveCount(4);
    await expect(noBots).toHaveCount(0);

    // A game with Russian words and three bots (T-7.3), in this room: one run of these tests may
    // open ten rooms (HN-NET-4).
    await words.selectOption('ru');
    await page.getByRole('button', { name: ru.lobby.sit.blue.hinter }).click();
    for (let left = 3; left > 0; left--) {
      await addBot.first().click();
      await expect(addBot).toHaveCount(left - 1);
    }
    expect(nudgeFiles).toEqual([]);
    await page.getByRole('button', { name: ru.lobby.start, exact: true }).click();
    await expect(page.getByTestId('card')).toHaveCount(20);
    const cards = (await page.getByTestId('card').allInnerTexts()).flatMap(
      (text) => text.toLowerCase().match(/[а-яё]+/gu) ?? [],
    );
    expect(cards.length).toBeGreaterThanOrEqual(20);

    // When the bots' team is first, it plays its turn before the Hinter gets theirs.
    const word = page.getByTestId('hint-word');
    await expect(word).toBeVisible({ timeout: 60_000 });
    const send = page.getByRole('button', { name: ru.game.send, exact: true });

    // The Hinter thinks for 30 s (D-52): a picture passes over the board and says its line. A
    // team's first hint has the picture from the right, here in the first of its three voices,
    // whichever team began the game. It stands on the Hinter's form, which stays in sight, and
    // takes no taps. Nothing of it was fetched until it was nearly due.
    const nudge = page.getByTestId('nudge');
    await expect(page.getByTestId('sound')).toBeVisible();
    await expect(nudge).toHaveCount(0);
    await expect.poll(() => nudgeFiles).toEqual(['200 NudgeShow']);
    await expect(nudge).toBeVisible({ timeout: 45_000 });
    await expect(nudge).toHaveAttribute('data-picture', 'table02');
    await expect(nudge).toHaveAttribute('data-sound', 'ne_dumay_cartoon');
    await expect(nudge).toHaveAttribute('data-from', 'right');
    await expect(nudge).toHaveCSS('pointer-events', 'none');
    const stands = (await nudge.boundingBox())!;
    const form = (await word.boundingBox())!;
    expect(stands.y + stands.height).toBeLessThanOrEqual(form.y + 1);
    // Its line and its picture, and nothing more. A busy browser may name a file twice, when it
    // takes from its own store what it had fetched ahead: so the files are told, not counted.
    expect([...new Set(nudgeFiles.slice(1))].sort()).toEqual([
      '200 sound/ne_dumay_cartoon.mp3',
      '200 sound/table02.webp',
    ]);
    await expect(nudge).toHaveCount(0, { timeout: 10_000 });
    // The bot does not know a row of keys, and it knows a word in a form that is not its plain one.
    await word.fill('йцукенг');
    await send.click();
    await expect(page.getByRole('alert')).toHaveText(ru.game.unknownWord);
    const known = ['красивые', 'большого', 'вкусная'].find((hint) =>
      cards.every((card) => !hint.includes(card) && !card.includes(hint)),
    )!;
    await word.fill(known);
    await send.click();
    await expect(page.getByTestId('phone-log')).toContainText(known, { ignoreCase: true });
    await expect(page.getByRole('alert')).toHaveCount(0);

    // The other team's bot gives its hints in Russian.
    await expect
      .poll(() => (game()?.log ?? []).filter((hint) => hint.team === 'orange').map((h) => h.word), {
        message: 'a hint of the other team’s bot',
        timeout: 150_000,
      })
      .toContainEqual(expect.stringMatching(/^[а-яё-]+$/iu));
    expect(leaks).toEqual([]);
  });
});

test('every interface language fits a 360 px phone, on Home and in the Lobby, and a TV', async ({
  page,
}) => {
  const problems: string[] = [];
  const check = async (where: string) =>
    problems.push(...(await tooWide(page)).map((what) => `${where}: ${what}`));

  for (const code of ['en', ...TRANSLATED]) {
    const texts = locale(code);
    await page.goto(`./?lang=${code}`);
    await expect(page.getByLabel(texts.home.name)).toBeVisible();
    // Under the logo, the main button is still on the first screen.
    const create = page.getByRole('button', { name: texts.home.create });
    await expect(create).toBeInViewport({ ratio: 1 });
    await check(`${code} Home`);
    // The language picker is at the top left, level with the heart, in Arabic too (D-31).
    const picker = (await page.getByRole('combobox', { name: texts.home.language }).boundingBox())!;
    const heart = (await page.getByTestId('support-open').boundingBox())!;
    const lower = picker.y + picker.height / 2 - (heart.y + heart.height / 2);
    if (Math.abs(lower) > 1) problems.push(`${code} Home: the picker ${lower} px below the heart`);
    if (picker.x !== 20) problems.push(`${code} Home: the picker ${picker.x} px from the left`);
    // What Practice opens is on the screen, all of it, with no scrolling by hand (HN-ROOM-4).
    await page.getByRole('button', { name: texts.home.practice }).click();
    await expect(page.getByTestId('practice')).toBeInViewport({ ratio: 1 });
    await check(`${code} Practice`);
  }

  // One room, seen in each language through its join link (D-19), with a Board screen beside it.
  // Christmas is on: its sound button makes the top rows as wide as they get.
  await page.goto('./?lang=en');
  await page.getByLabel(en.home.name).fill('Ada');
  await page.getByRole('button', { name: en.home.create }).click();
  await page.getByLabel(en.lobby.christmas).click();
  await expect(page.getByTestId('sound')).toBeVisible();
  // A bot in one seat of each team, so that both of a seat's buttons for bots are there too.
  const addBot = (team: string) =>
    page.getByTestId(`team-${team}`).getByRole('button', { name: en.lobby.addBot });
  await addBot('blue').last().click();
  await addBot('orange').first().click();
  await expect(page.getByRole('button', { name: en.lobby.remove })).toHaveCount(2);
  problems.push(...(await audit(page, 'Lobby with bots')));
  const room = new URL(page.url()).searchParams.get('room');
  const tv = await page.context().newPage();
  await tv.setViewportSize({ width: 960, height: 540 });
  for (const code of TRANSLATED) {
    const texts = locale(code);
    await Promise.all([
      page.goto(`./?room=${room}&lang=${code}`),
      tv.goto(`./tv?room=${room}&view=board&lang=${code}`),
    ]);
    for (const screen of [page, tv]) await expect(screen.getByTestId('sound')).toBeVisible();
    await expect(page.getByText(texts.lobby.settings, { exact: true })).toBeVisible();
    // The server names no bot, so each screen does it in its own language.
    const bot = texts.lobby.bot.replace('{{level}}', texts.lobby.botLevels.normal);
    for (const screen of [page, tv])
      await expect(screen.getByText(bot, { exact: true })).toHaveCount(2);
    await check(`${code} Lobby`);
    // The host's word-language picker shares its row, and stays wide enough to read.
    const picker = (await page.getByLabel(texts.lobby.wordLang).boundingBox())!;
    if (picker.width < 112) problems.push(`${code} Lobby: a picker ${picker.width} px wide`);
    await expect(tv.getByRole('heading', { level: 1 })).toHaveText(texts.board.scan);
    problems.push(...(await misfits(tv, 'none')).map((what) => `${code} TV: ${what}`));
  }

  expect(problems).toEqual([]);
});

test('Home with How to play, and Credits, pass the accessibility audit', async ({ page }) => {
  const problems: string[] = [];
  await page.goto('./');
  await expect(page.getByLabel(en.home.name)).toBeVisible();
  await expect(page.getByRole('heading', { name: en.howto.title })).toBeVisible();
  problems.push(...(await audit(page, 'Home')));
  await page.getByRole('button', { name: en.home.practice }).click();
  await expect(page.getByTestId('practice')).toBeVisible();
  problems.push(...(await audit(page, 'Home with Practice open')));

  await page.getByRole('button', { name: en.credits.title }).click();
  await expect(page.getByRole('button', { name: en.credits.back })).toBeVisible();
  problems.push(...(await audit(page, 'Credits')));

  // Every library in the build is on the page, and its link opens the licence texts (HN-IP-6).
  const library = page.getByRole('link', { name: 'i18next' }).first();
  const texts = await (await page.request.get((await library.getAttribute('href'))!)).text();
  const bundled = [...texts.matchAll(/^## (\S+) - /gm)].map(([, name]) => name!);
  const credited = (await page.getByRole('main').innerText()).toLowerCase().replaceAll(' ', '-');
  expect(bundled).toContain('react-dom');
  for (const name of bundled)
    if (!credited.includes(name)) problems.push(`Credits: ${name} is missing`);

  // The source link opens the public copy of the code, at the address in package.json (D-45).
  await expect(page.getByRole('link', { name: en.credits.source })).toHaveAttribute('href', SOURCE);
  problems.push(...(await tooWide(page)).map((what) => `Credits: ${what}`));
  // The page fits a phone in a language written from the right, too.
  await page.goto('./?lang=he');
  await page.getByRole('button', { name: he.credits.title }).click();
  await expect(page.getByRole('link', { name: he.credits.source })).toBeVisible();
  problems.push(...(await tooWide(page)).map((what) => `Credits in Hebrew: ${what}`));

  expect(problems).toEqual([]);
});

test('Practice starts a game with bots at once, without a name, warns of a word that the bot does not know, and is played to its end (HN-ROOM-4, HN-BOT-7, HN-NFR-4)', async ({
  page,
}) => {
  // Three bots play it, and they take their time, as people do (HN-BOT-5).
  test.setTimeout(300_000);
  const leaks: string[] = [];
  const game = followGame(page, 'the Hinter', leaks);
  // What the page tells the counter about games with bots (D-41, D-42).
  const botGames: unknown[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'POST' || !r.url().endsWith('/stats')) return;
    const event = r.postDataJSON();
    if (['bots', 'withbots'].includes(event.e)) botGames.push(event);
  });
  // The Hinter's nudge is for a screen in Russian (D-52): this one fetches nothing of it.
  const nudgeFiles: string[] = [];
  page.on('request', (r) => {
    if (/NudgeShow|\/sound\//.test(r.url())) nudgeFiles.push(r.url());
  });
  await page.goto('./');
  await page.getByRole('button', { name: en.home.practice }).click();
  const start = page.getByRole('button', { name: en.home.practiceRole.hinter, exact: true });
  // A start that fails says why, and on the screen: the box is at its foot.
  await page.route('**/rooms', (route) => route.abort());
  await start.click();
  await expect(page.getByRole('alert')).toHaveText(en.api.network);
  await expect(page.getByRole('alert')).toBeInViewport({ ratio: 1 });
  await page.unroute('**/rooms');

  await start.click();
  await expect(page.getByTestId('card')).toHaveCount(20);
  // When the bots' team is first, it plays its turn before the Hinter gets theirs.
  const word = page.getByTestId('hint-word');
  await expect(word).toBeVisible({ timeout: 60_000 });
  // With no Christmas and no nudge the game has no sound, and so no sound button.
  await expect(page.getByTestId('sound')).toHaveCount(0);

  const send = page.getByRole('button', { name: en.game.send, exact: true });
  const sendAnyway = page.getByTestId('send-anyway');
  await word.fill('zzyzx');
  await send.click();
  await expect(page.getByRole('alert')).toHaveText(en.game.unknownWord);
  expect(await audit(page, 'A word that the bot does not know')).toEqual([]);

  // The warning is about that word alone. The Hinter may keep the word, and then it counts.
  await word.fill('zzyzxx');
  await expect(sendAnyway).toHaveCount(0);
  await send.click();
  await sendAnyway.click();
  await expect(page.getByTestId('hint')).toContainText('zzyzxx');
  await expect(word).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);

  // ── The rest of the solo game (T-6.8): the Hinter's bot guesses, and the other team's two bots
  // play with nobody's help. From here the hint is a word that the bot knows and that is no part
  // of a card, nor a card of it: it goes out at once, with no warning.
  const cards = (await page.getByTestId('card').allInnerTexts()).flatMap(
    (text) => text.toLowerCase().match(/[a-z]+/g) ?? [],
  );
  const known = ['dangerous', 'delicious', 'beautiful'].find((hint) =>
    cards.every((card) => !hint.includes(card) && !card.includes(hint)),
  )!;
  await playToEnd(game, {
    'blue/hint': async () => {
      await word.fill(known);
      await send.click();
      await expect(page.getByTestId('phone-log')).toContainText(known);
    },
  });

  // Either team may have won. The end shows what each hint of the other team's bot was aimed at,
  // and not before (HN-BOT-8); the Hinter's own hints were a person's.
  await expect(page.getByTestId('turn')).toHaveAttribute('data-winner', /^(blue|orange)$/);
  await expectAims(page, game(), ['orange'], en.game.aimedAt.replace('{{cards}}', ''));
  expect(leaks).toEqual([]);
  expect(nudgeFiles).toEqual([]);
  expect(await misfits(page, 'phone-log')).toEqual([]);
  expect(await audit(page, 'End of a solo game')).toEqual([]);
  // One person with bots, once for the whole game. Leave after the end is not a game left.
  await page.getByRole('button', { name: en.room.leave, exact: true }).click();
  await expect(page.getByLabel(en.home.name)).toBeVisible();
  expect(botGames).toEqual([
    { e: 'bots', lang: 'en', people: 'one', level: 'normal' },
    { e: 'withbots', lang: 'en', people: 'one', did: 'started' },
    { e: 'withbots', lang: 'en', people: 'one', did: 'finished' },
  ]);
});

test('the host Home has the TV steps but no TV box and no Join (D-25)', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByLabel(en.home.name)).toBeVisible();
  await expect(page.getByRole('button', { name: en.home.join })).toHaveCount(0);
  await expect(page.getByLabel(en.home.code)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: en.tv.steps.title })).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByRole('button', { name: en.tv.open })).toHaveCount(0);
});

/** The Board screen's title for a room that does not exist, as BCDFG here. */
const GONE = en.room.title.replace('{{code}}', 'BCDFG');

test('the TV page opens a Board screen, which goes back to it on Leave (D-25)', async ({
  page,
}) => {
  await page.goto('./tv');
  await expect(page.getByLabel(en.tv.code)).toBeFocused();
  expect(await audit(page, 'TV page')).toEqual([]);
  await page.getByLabel(en.tv.code).fill('abc');
  await page.getByRole('button', { name: en.tv.open }).click();
  await expect(page.getByRole('alert')).toHaveText(en.home.badCode);
  await page.getByLabel(en.tv.code).fill('BCDFG');
  await page.getByRole('button', { name: en.tv.open }).click();
  await expect(page).toHaveURL(/\/tv\?room=BCDFG&view=board$/);
  await expect(page.getByRole('heading', { name: GONE })).toBeVisible();
  await page.getByRole('button', { name: en.room.leave }).click();
  await expect(page).toHaveURL(/\/tv$/);
  await expect(page.getByLabel(en.tv.code)).toBeVisible();
});

/** The logo in `file` is the page's title, and its picture has come (D-31). */
async function showsLogo(page: Page, texts: typeof en, file: string) {
  const logo = page.getByRole('heading', { level: 1 }).getByRole('img', { name: texts.app.name });
  await expect(logo).toHaveAttribute('src', new RegExp(`/logo/${file}$`));
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1056);
  await expect(page).toHaveTitle(texts.app.name);
}

test('Home shows the logo in its language, the host’s and an invited player’s (D-31)', async ({
  page,
}) => {
  for (const [code, file] of [
    ['en', 'en.webp'],
    ['ru', 'ru.webp'],
    ['uk', 'uk.webp'],
    ['he', 'he.webp'],
    ['de', 'en.webp'],
  ] as const) {
    const texts = locale(code);
    await page.goto(`./?lang=${code}`);
    await showsLogo(page, texts, file);
    await page.goto(`./?room=BCDFG&lang=${code}`);
    await showsLogo(page, texts, file);
    await expect(page.getByRole('button', { name: texts.home.join })).toBeInViewport({ ratio: 1 });
  }
});

test('the TV page shows the logo in its language, on a TV with nothing to scroll (D-31)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 540 });
  await page.goto('./tv');
  /** The page has its logo, and fits with a message too. */
  async function shows(texts: typeof en, file: string) {
    await showsLogo(page, texts, file);
    await page.getByRole('button', { name: texts.tv.open }).click();
    await expect(page.getByRole('alert')).toHaveText(texts.home.badCode);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(540);
  }
  await shows(en, 'en.webp');
  // The small language picker at the foot.
  await page.getByLabel(en.home.language).selectOption('ru');
  await shows(ru, 'ru.webp');
  const uk = locale('uk');
  await page.getByLabel(ru.home.language).selectOption('uk');
  await shows(uk, 'uk.webp');
  const he = locale('he');
  await page.getByLabel(uk.home.language).selectOption('he');
  await shows(he, 'he.webp');
  // Every other language has the English logo.
  await page.getByLabel(he.home.language).selectOption('de');
  await shows(locale('de'), 'en.webp');
});

test.describe('the TV page and a Board screen keep the TV’s screen on (D-26)', () => {
  test('with one wake lock, where the browser has one', async ({ page }) => {
    await page.addInitScript(() => {
      const locks: { type: string; released: boolean }[] = [];
      Object.defineProperty(navigator, 'wakeLock', {
        configurable: true,
        value: {
          request: async (type: string) => {
            const lock = {
              type,
              released: false,
              release: async () => void (lock.released = true),
            };
            locks.push(lock);
            return lock;
          },
        },
      });
      Object.assign(window, { wakeLocks: locks });
    });
    // The locks now held. React mounts a screen twice in development, so the first is let go.
    const held = () =>
      page.evaluate(() =>
        (window as { wakeLocks?: { type: string; released: boolean }[] })
          .wakeLocks!.filter((lock) => !lock.released)
          .map((lock) => lock.type),
      );
    await page.goto('./tv?room=BCDFG&view=board');
    await expect(page.getByRole('heading', { name: GONE })).toBeVisible();
    await expect.poll(held).toEqual(['screen']);
    // Leave goes to the TV page, which holds its own and not the Board screen's too.
    await page.getByRole('button', { name: en.room.leave }).click();
    await expect(page).toHaveURL(/\/tv$/);
    await expect.poll(held).toEqual(['screen']);
  });

  // Playwright's own Chromium cannot play H.264, so this one test runs in Edge.
  test('with a silent film over the whole page, though the wake lock never answers', async ({
    baseURL,
    playwright,
  }) => {
    const edge = await playwright.chromium.launch({ channel: 'msedge' });
    try {
      const page = await edge.newPage({ baseURL, locale: 'en-US' });
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'wakeLock', {
          configurable: true,
          value: { request: () => new Promise(() => {}) },
        }),
      );
      const film = page.getByTestId('awake-film');
      const plays = () =>
        film.evaluate((v: HTMLVideoElement) => {
          const box = v.getBoundingClientRect();
          const covers = box.width === innerWidth && box.height === innerHeight;
          return covers && !v.paused && v.muted && v.loop && v.currentTime > 0;
        });
      await page.goto('./tv');
      await expect(film).toHaveCount(1);
      await expect.poll(plays).toBe(true);

      await page.getByLabel(en.tv.code).fill('BCDFG');
      await page.getByRole('button', { name: en.tv.open }).click();
      await expect(page.getByRole('heading', { name: GONE })).toBeVisible();
      await expect(film).toHaveCount(1);
      await expect.poll(plays).toBe(true);
      // Nobody sees it, and it takes no taps: Leave still works.
      await expect(film).toHaveCSS('opacity', '0');
      await page.getByRole('button', { name: en.room.leave }).click();
      await expect(page).toHaveURL(/\/tv$/);

      // A player's phone may sleep.
      await page.goto('./');
      await expect(page.getByLabel(en.home.name)).toBeVisible();
      await expect(film).toHaveCount(0);
    } finally {
      await edge.close();
    }
  });
});

test('an invited Home has the name, the code and Join, and passes the audit', async ({ page }) => {
  await page.goto('./?room=BCDFG&lang=en');
  await expect(page.getByLabel(en.home.name)).toBeVisible();
  await expect(page.getByLabel(en.home.code)).toHaveValue('BCDFG');
  await expect(page.getByRole('button', { name: en.home.join })).toBeVisible();
  await expect(page.getByRole('button', { name: en.home.create })).toHaveCount(0);
  await expect(page.getByRole('button', { name: en.home.practice })).toHaveCount(0);
  await expect(page.getByRole('button', { name: en.tv.open })).toHaveCount(0);
  await expect(page.getByRole('button', { name: en.credits.title })).toHaveCount(0);
  // A guest gets no language picker: the link and the phone decide (D-31).
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await expect(page.getByTestId('howto')).toBeVisible();
  // A phone shows the cards left as numbers alone, so How to play says what they are (D-31).
  await expect(page.getByTestId('howto')).toContainText(en.howto.winning.left);
  expect(await audit(page, 'Invited Home')).toEqual([]);
});

test('the How to play pictures load only when the box is scrolled to them', async ({ page }) => {
  const pictures = new Set<string>();
  page.on('requestfinished', (request) => {
    if (request.url().includes('/howto/')) pictures.add(request.url());
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect([...pictures]).toEqual([]);

  const images = page.getByTestId('howto').locator('img');
  await expect(images).toHaveCount(5);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(Number(await image.getAttribute('width')));
  }
  expect(pictures.size).toBe(5);
});

test('Support Author opens its sheet, which Esc, the close button and a tap outside close', async ({
  page,
}) => {
  await page.goto('./');
  const button = page.getByTestId('support-open');
  const sheet = page.getByRole('dialog', { name: en.support.title });
  await expect(button).toHaveAccessibleName(en.support.open);

  // The site's four ways to give, in its order (D-22), and it passes the audit while open.
  await button.click();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading', { level: 3 })).toHaveText([
    /^PayID/,
    'GitHub Sponsors',
    /^Bitcoin Lightning/,
  ]);
  await expect(sheet.getByRole('link', { name: en.support.kofi })).toBeVisible();
  // Then PayPal, as in the owner's other games (D-23).
  await expect(sheet.getByRole('link', { name: 'PayPal' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.paypal\.com\/ncp\/payment\//,
  );
  await expect(sheet).not.toContainText('Coffee');
  expect(await audit(page, 'Support sheet')).toEqual([]);

  // Esc closes it and gives focus back to the button.
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await sheet.getByRole('button', { name: en.support.close }).click();
  await expect(sheet).toBeHidden();

  // On a phone it is a bottom sheet, so the top of the page is outside it.
  await button.click();
  await expect(sheet).toBeVisible();
  await page.mouse.click(180, 10);
  await expect(sheet).toBeHidden();
});

test('a link ending in #support opens the Support sheet on load, and only once', async ({
  page,
}) => {
  await page.goto('./#support');
  const sheet = page.getByRole('dialog', { name: en.support.title });
  await expect(sheet).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  // The heart is the Support red (D-24), not the team orange.
  const heart = page.getByTestId('support-open').locator('.support-heart');
  const colours = await heart.evaluate((el) => [
    getComputedStyle(el).color,
    getComputedStyle(document.documentElement).getPropertyValue('--color-heart').trim(),
  ]);
  expect(colours[1]).toBe('#d6336c');
  expect(colours[0]).toBe('rgb(214, 51, 108)');
});

test('in a right-to-left page the Support button stays top right, unmirrored (design §8)', async ({
  page,
}) => {
  await page.goto('./');
  const button = page.getByTestId('support-open');
  const place = () =>
    button.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const heart = el.querySelector('.support-heart')!.getBoundingClientRect();
      return { right: Math.round(innerWidth - r.right), heartFirst: heart.x < r.x + r.width / 2 };
    });
  const ltr = await place();
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  expect(await place()).toEqual(ltr);
  expect(ltr.heartFirst).toBe(true);
});

test('Support sheet: the copy buttons say so, and select the address when the clipboard refuses', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await page.getByTestId('support-open').click();
  const sheet = page.getByRole('dialog', { name: en.support.title });

  // The Lightning code is drawn at build time, in ink on white (HN-SUP-2, -3).
  const qr = sheet.getByRole('img', { name: en.support.lightning.qr });
  await expect(qr).toBeVisible();
  expect(await qr.locator('path').getAttribute('d')).toMatch(/^M4 4h7v1h-7z/);

  // The label changes while a copy is done, so the buttons are found by place, not by name.
  const copyButtons = sheet.getByRole('button').filter({ hasText: /^(Copy |Copied|Selected)/ });
  const copyPayId = copyButtons.nth(0);
  const copyAddress = copyButtons.nth(1);
  await copyPayId.click();
  await expect(copyPayId).toHaveText(en.support.copied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'markwebtools@oursharedcode.com',
  );
  await expect(copyPayId).toHaveText(en.support.copyPayId); // back after a moment

  await copyAddress.click();
  await expect(copyAddress).toHaveText(en.support.copied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'curvyhockey439@walletofsatoshi.com',
  );
  expect(await audit(page, 'Support sheet with copy feedback')).toEqual([]);

  // A browser that refuses the clipboard: the address is selected and the button says to copy it.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'));
  });
  await copyPayId.click();
  await expect(copyPayId).toHaveText(en.support.selected);
  expect(await page.evaluate(() => String(getSelection()))).toBe('markwebtools@oursharedcode.com');
});

test('Tab moves through Home top to bottom with a visible focus ring', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByLabel(en.home.name)).toBeVisible();
  let lastTop = -1;
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      return {
        top: el.getBoundingClientRect().top + window.scrollY,
        ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
      };
    });
    expect(focus.ring, `focus ring on stop ${i + 1}`).toBe(true);
    expect(focus.top, `stop ${i + 1} is not above the last`).toBeGreaterThanOrEqual(lastTop - 1);
    lastTop = focus.top;
  }
});
