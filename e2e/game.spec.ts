// SPDX-License-Identifier: AGPL-3.0-only
//
// A full 4-human game (HN-NFR-4): four phones and a Board screen, each in its own browser
// context, play one room from Home to the end. On the way one Guesser reloads mid-game and
// takes their seat back (HN-ROOM-5), and every message the Board screen and the Guessers get
// is checked for card kinds they must not know. The Lobby, Game and End views, and the Board
// screen, each pass the accessibility audit in `a11y.ts` (HN-UI-5). The Board screen is the size
// of an Android TV's page, and every part of it stays on the screen with nothing to scroll but
// the history (D-26).
//
// The test plays fast and right: each Hinter's page shows the map, so the test reads it there
// and has the Guessers pick their own team's cards.
//
// The last test here is two games with bots in one room (T-6.8): three people and a bot, then
// two people against a team of bots. The solo game is in `screens.spec.ts`, with Practice. The
// server lets one address make ten rooms an hour (HN-NET-4), and these files make all ten: a
// test that needs one more room must share a room, as that test does.

import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { THEMES_EN } from '../apps/worker/src/words/themes.ts';
import { langTag } from '../packages/shared/src/index.ts';
import { audit } from './a11y.ts';
import { misfits, tooWide } from './misfits.ts';
import { expectAims, followGame, hiddenOf, openedNow, playToEnd, type Moves } from './play.ts';
import { readQr } from './qr.ts';

const LOCALE_DIR = resolve(import.meta.dirname, '../apps/client/src/i18n');
const locale = (code: string) =>
  JSON.parse(readFileSync(resolve(LOCALE_DIR, `${code}.json`), 'utf8'));
const en = locale('en');

/** Every interface language with a text file. */
const LOCALES = readdirSync(LOCALE_DIR)
  .filter((name) => name.endsWith('.json'))
  .map((name) => name.slice(0, -'.json'.length));

type Team = 'blue' | 'orange';
const other = (team: Team): Team => (team === 'blue' ? 'orange' : 'blue');

/** A word that is on no card and inside none, in any language's list. */
const HINT = 'Zyxwq';

/** The default board, 4×5, with no timers. */
const CARDS = 20;

const PHONE = { width: 360, height: 640 };
/** What an Android TV's browser gives a page: the smallest screen a Board screen is drawn for. */
const TV = { width: 960, height: 540 };

/** The colour of a card's fill, read from a picture of it just under its top edge, above the word. */
async function fillOf(card: Locator): Promise<number[]> {
  const png = await card.screenshot({ animations: 'disabled' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const at =
    (Math.round(info.height * 0.15) * info.width + Math.round(info.width / 4)) * info.channels;
  return [data[at]!, data[at + 1]!, data[at + 2]!];
}

/** WCAG's contrast of white words on a fill of this colour. */
function whiteOn(fill: number[]): number {
  const [r, g, b] = fill.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05);
}

/**
 * Every room state this page receives, checked as it arrives: before the game ends, the map
 * holds a kind only where the card is revealed. `checked` counts the game states seen, so that a
 * watch that saw nothing cannot pass.
 */
function watchForLeaks(page: Page, who: string, leaks: string[], checked: Map<string, number>) {
  checked.set(who, 0);
  page.on('websocket', (socket) => {
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      const game = message.t === 'state' ? message.room.game : null;
      if (!game || game.phase === 'over') return;
      checked.set(who, checked.get(who)! + 1);
      game.map.forEach((kind: string | null, i: number) => {
        if (kind !== game.revealed[i]) leaks.push(`${who}: card ${i} is ${kind}`);
      });
    });
  });
}

async function open(browser: Browser, size: { width: number; height: number }) {
  const context = await browser.newContext({ viewport: size });
  return context.newPage();
}

/**
 * Home → name → Create room or Join, then the seat. When players join one after another, the
 * laptop these run on often holds all traffic for 10 s and then drops the connection that was
 * bringing the page's script: that page stays empty, so it is opened again.
 */
async function enter(page: Page, name: string, code: string | null) {
  const field = page.getByLabel(en.home.name);
  await expect(async () => {
    await page.goto(code ? `./?room=${code}` : './');
    await expect(field).toBeVisible({ timeout: 15_000 });
  }).toPass({ timeout: 90_000 });
  await field.fill(name);
  await page.getByRole('button', { name: code ? en.home.join : en.home.create }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/[A-Z]{5}/);
}

async function sit(page: Page, team: Team, role: 'hinter' | 'guesser') {
  await page.getByRole('button', { name: en.lobby.sit[team][role] }).click();
}

/** The steps that a tab has reported to the counter (D-34). */
const marks = (page: Page) =>
  page.evaluate(() => (sessionStorage.getItem('hintuition.counted') ?? '').split(','));

/** The kind of every card, as a Hinter's page shows it. */
const kindsOn = (page: Page) =>
  page.getByTestId('card').evaluateAll((cards) => cards.map((c) => c.getAttribute('data-kind')));

async function giveHint(hinter: Page, count: number) {
  await hinter.getByTestId('hint-word').fill(HINT);
  for (let n = 1; n < count; n++) await hinter.getByRole('button', { name: en.game.more }).click();
  await expect(hinter.getByTestId('hint-count')).toHaveText(String(count));
  // + must not take focus: on a phone that closes the keyboard (the Android white area).
  await expect(hinter.getByTestId('hint-word')).toBeFocused();
  await hinter.getByRole('button', { name: en.game.send }).click();
}

/**
 * The Support button in play is the heart alone (HN-SUP-5): named for screen readers, at the
 * right-hand end of the top bar above the board (on a wide Board screen the hint log has the
 * column to its right), and touching no card and no other control.
 */
async function expectHeartOnly(page: Page, who: string) {
  const heart = page.getByTestId('support-open');
  await expect(heart, who).toBeVisible();
  await expect(heart, who).toHaveAccessibleName(en.support.open);
  expect(await heart.innerText(), who).toBe('♥');
  const box = (await heart.boundingBox())!;
  const bar = (await heart.locator('xpath=ancestor::header').boundingBox())!;
  expect(box.x + box.width, `${who}: at the right`).toBeGreaterThan(bar.x + bar.width - 12);
  const firstCard = (await page.getByTestId('card').first().boundingBox())!;
  expect(box.y + box.height, `${who}: above the board`).toBeLessThanOrEqual(firstCard.y);
  const others = await page
    .locator('[data-testid=card], button:visible, a:visible, input:visible')
    .evaluateAll((els) =>
      els
        .filter((el) => el.getAttribute('data-testid') !== 'support-open')
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            name: el.textContent?.trim().slice(0, 20),
            x: r.x,
            y: r.y,
            w: r.width,
            h: r.height,
          };
        }),
    );
  const overlaps = others.filter(
    (o) =>
      o.w > 0 &&
      o.x < box.x + box.width &&
      box.x < o.x + o.w &&
      o.y < box.y + box.height &&
      box.y < o.y + o.h,
  );
  expect(overlaps, `${who}: covers nothing`).toEqual([]);
}

async function reveal(guesser: Page, card: number) {
  const target = guesser.getByTestId('card').nth(card);
  await target.click();
  await guesser.getByTestId('reveal').click();
  await expect(target).toHaveAttribute('data-revealed', 'true');
}

test('four players and a Board screen play a full game, with a reload mid-game', async ({
  browser,
}) => {
  const leaks: string[] = [];
  const checked = new Map<string, number>();
  // Accessibility problems (HN-UI-5), collected on the way and checked at the end.
  const problems: string[] = [];

  // ── Lobby: one creates the room, three join with its link and all take seats.
  const ana = await open(browser, PHONE);
  await enter(ana, 'Ana', null);
  const code = (await ana.getByTestId('room-code').innerText()).trim();
  expect(code).toMatch(/^[A-Z]{5}$/);

  const ben = await open(browser, PHONE);
  const cy = await open(browser, PHONE);
  const di = await open(browser, PHONE);
  watchForLeaks(ben, 'Ben', leaks, checked);
  watchForLeaks(di, 'Di', leaks, checked);
  await enter(ben, 'Ben', code);
  await enter(cy, 'Cy', code);
  await enter(di, 'Di', code);

  await sit(ana, 'blue', 'hinter');
  await sit(ben, 'blue', 'guesser');
  await sit(cy, 'orange', 'hinter');
  await sit(di, 'orange', 'guesser');

  // ── Board screen: the TV types the code on the TV page, as the steps in the host's Lobby say
  // (a joiner's has none); a large code and QR on the left, under a line that says to scan it
  // (D-31), and the names: the host, and each team's Hinter and Guessers (D-26).
  await expect(ana.getByTestId('tv-steps')).toBeVisible();
  await expect(ben.getByTestId('tv-steps')).toHaveCount(0);
  const board = await open(browser, TV);
  watchForLeaks(board, 'Board', leaks, checked);
  await board.goto('./tv');
  await board.getByLabel(en.tv.code).fill(code);
  await board.getByRole('button', { name: en.tv.open }).click();
  await expect(board).toHaveURL(new RegExp(`room=${code}&view=board`));
  await expect(board.getByTestId('room-code')).toHaveText(code);
  const scan = board.getByRole('heading', { level: 1 });
  await expect(scan).toHaveText(en.board.scan);
  await expect(board.getByText(en.room.title.replace('{{code}}', code))).toHaveCount(0);
  await expect(board.getByRole('region', { name: en.lobby.invite }).locator('svg')).toBeVisible();
  await expect(board.getByTestId('host')).toContainText('Ana');
  await expect(board.getByTestId('team-blue')).toContainText('Ana');
  await expect(board.getByTestId('team-blue')).toContainText('Ben');
  await expect(board.getByTestId('team-orange')).toContainText('Cy');
  await expect(board.getByTestId('team-orange')).toContainText('Di');
  // The Support panel (D-24): its QR code opens Home with the sheet open, not this room. It is at
  // the top right, with the join code on the left half (D-26), and nothing needs scrolling.
  const panel = board.getByTestId('support-panel');
  await expect(panel).toBeVisible();
  const panelBox = (await panel.boundingBox())!;
  const joinBox = (await board.getByRole('region', { name: en.lobby.invite }).boundingBox())!;
  const scanBox = (await scan.boundingBox())!;
  expect(scanBox.y + scanBox.height, 'what to do, above the code').toBeLessThanOrEqual(joinBox.y);
  expect(joinBox.x + joinBox.width, 'join code on the left').toBeLessThan(TV.width / 2);
  expect(panelBox.x + panelBox.width, 'panel at the right').toBeGreaterThan(TV.width - 24);
  expect(panelBox.y, 'panel at the top').toBeLessThan(TV.height / 4);
  expect(await misfits(board, 'none')).toEqual([]);
  const supportQr = await readQr(panel.locator('svg'));
  expect(supportQr).toMatch(/^https?:\/\/[^?#]+(\?lang=\w+)?#support$/);
  expect(supportQr).not.toContain('room=');
  problems.push(...(await audit(ana, 'Lobby')), ...(await audit(board, 'Board lobby')));

  // ── Start. Everyone sees the same board and turn.
  await ana.getByRole('button', { name: en.lobby.start }).click();
  for (const page of [ana, ben, cy, di, board]) {
    await expect(page.getByTestId('card')).toHaveCount(CARDS);
  }
  const first = (await board.getByTestId('turn').getAttribute('data-turn')) as Team;
  const second = other(first);
  const hinter = { blue: ana, orange: cy };
  const guesser = { blue: ben, orange: di };
  const words = await board.getByTestId('card').allInnerTexts();

  // In play the Board screen keeps the names, with the history under them, in a column on the
  // right of the board; everything is on the screen (D-26).
  const lastCard = (await board.getByTestId('card').last().boundingBox())!;
  const history = (await board.getByTestId('board-log').boundingBox())!;
  expect(history.x, 'history right of the board').toBeGreaterThan(lastCard.x + lastCard.width);
  await expect(board.getByTestId('host')).toContainText('Ana');
  await expect(board.getByTestId('team-orange')).toContainText('Di');
  expect(await misfits(board, 'board-log-scroll')).toEqual([]);

  // Guessers and the Board screen know no kinds; Hinters know all of them.
  await expect(board.locator('[data-testid=card][data-kind]')).toHaveCount(0);
  // The big Support panel is for the lobby only, never during play (D-24).
  await expect(board.getByTestId('support-panel')).toHaveCount(0);
  // In play only the heart shows, at the top right, clear of the board and the controls, in a
  // right-to-left page too (HN-SUP-5, design §8). The Guesser's heart opens the sheet and Esc
  // closes it again.
  for (const [page, who] of [
    [ben, 'Guesser'],
    [board, 'Board'],
  ] as const) {
    await expectHeartOnly(page, who);
    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await expectHeartOnly(page, `${who}, right to left`);
    await page.evaluate(() => document.documentElement.removeAttribute('dir'));
  }
  const heart = ben.getByTestId('support-open');
  await heart.click();
  const sheet = ben.getByRole('dialog', { name: en.support.title });
  await expect(sheet).toBeVisible();
  await ben.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(heart).toBeFocused();
  await expect(ben.locator('[data-testid=card][data-kind]')).toHaveCount(0);
  await expect(cy.locator('[data-testid=card][data-kind]')).toHaveCount(CARDS);
  const map = await kindsOn(ana);
  const cardsOf = (team: Team) => map.flatMap((kind, i) => (kind === team ? [i] : []));

  // ── Turn 1: the first team finds one card, then ends its turn.
  await expect(board.getByTestId('page')).toHaveAttribute('data-tint', `${first}/25`);
  await giveHint(hinter[first], 1);
  await expect(board.getByTestId('hint')).toContainText(HINT);
  // The hint pops up in front of everything, and the pages turn from the team's 25 % tint to
  // its 50 % (D-21); the Guesser picks and reveals through the pop-up.
  for (const page of [guesser[first], board]) {
    await expect(page.getByTestId('hint-flyer')).toContainText(HINT);
    await expect(page.getByTestId('page')).toHaveAttribute('data-tint', `${first}/50`);
  }
  const firstCard = cardsOf(first)[0]!;
  await reveal(guesser[first], firstCard);
  // After three seconds it flies into the hint line, and is gone.
  for (const page of [guesser[first], board]) {
    await expect(page.getByTestId('hint-flyer')).toHaveCount(0);
  }
  await expect(board.getByTestId('card').nth(firstCard)).toHaveAttribute('data-kind', first);
  await expect(board.getByTestId(`left-${first}`)).toContainText(String(cardsOf(first).length - 1));
  // The Guesser's screen fits a 360×640 phone with no scrolling (HN-UI-4), with the history of
  // the game in a strip under the board: the hint and the card it found (D-26). The Board screen
  // has the same history.
  for (const [page, log, scroller] of [
    [guesser[first], 'phone-log', 'phone-log'],
    [hinter[first], 'phone-log', 'phone-log'],
    [board, 'board-log', 'board-log-scroll'],
  ] as const) {
    await expect(page.getByTestId(log)).toContainText(HINT);
    await expect(page.getByTestId(log)).toContainText(words[firstCard]!);
    expect(await misfits(page, scroller), log).toEqual([]);
  }
  // A word is drawn up to 22 px on a phone, a fifth more than the first 18, and shrinks to fit
  // its card (D-26, HN-UI-4).
  const sizes = await guesser[first]
    .getByTestId('card')
    .evaluateAll((cards) =>
      cards.map((card) => parseFloat(getComputedStyle(card.lastElementChild!).fontSize)),
    );
  expect(Math.max(...sizes)).toBe(22);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  problems.push(
    ...(await audit(hinter[first], 'Hinter')),
    ...(await audit(guesser[first], 'Guesser')),
    ...(await audit(board, 'Board game')),
  );
  await guesser[first].getByTestId('end-turn').click();
  await expect(board.getByTestId('turn')).toHaveAttribute('data-turn', second);
  await expect(board.getByTestId('page')).toHaveAttribute('data-tint', `${second}/25`);

  // ── Reload mid-game: the second team's Guesser comes back to the same seat.
  await guesser[second].reload();
  await expect(guesser[second].getByTestId('card')).toHaveCount(CARDS);
  await expect(guesser[second].getByTestId('turn')).toHaveAttribute('data-turn', second);
  await expect(guesser[second].getByTestId('card').nth(firstCard)).toHaveAttribute(
    'data-revealed',
    'true',
  );

  // ── Turn 2: the second team reveals a neutral card, which ends its turn. A neutral card is
  // grey with white words, dark enough to read them (D-26, HN-UI-5).
  await giveHint(hinter[second], 1);
  const neutral = map.indexOf('neutral');
  await reveal(guesser[second], neutral);
  await expect(board.getByTestId('turn')).toHaveAttribute('data-turn', first);
  for (const page of [guesser[second], board]) {
    const card = page.getByTestId('card').nth(neutral);
    await expect(card).toHaveCSS('color', 'rgb(255, 255, 255)');
    const fill = await fillOf(card);
    expect(Math.max(...fill) - Math.min(...fill), 'a grey').toBeLessThan(30);
    expect(whiteOn(fill), 'white words on the grey').toBeGreaterThanOrEqual(4.5);
  }
  await expect(guesser[second].getByTestId('phone-log')).toContainText(words[neutral]!);

  // ── Turn 3: the first team finds one more card and stops.
  await giveHint(hinter[first], 1);
  await reveal(guesser[first], cardsOf(first)[1]!);
  await guesser[first].getByTestId('end-turn').click();
  await expect(board.getByTestId('turn')).toHaveAttribute('data-turn', second);

  // ── Turn 4: the second team finds all its cards and wins.
  const toFind = cardsOf(second);
  await giveHint(hinter[second], Math.min(toFind.length, 9));
  for (const card of toFind) await reveal(guesser[second], card);

  // ── End: everyone sees the winner; the Board screen shows the full map and the log.
  for (const page of [ana, ben, cy, di, board]) {
    await expect(page.getByTestId('turn')).toHaveAttribute('data-winner', second);
  }
  await expect(board.locator('[data-testid=card][data-kind]')).toHaveCount(CARDS);
  await expect(board.getByTestId('board-log')).toContainText(HINT);
  await expect(board.getByTestId('page')).not.toHaveAttribute('data-tint');
  expect(await misfits(board, 'board-log-scroll')).toEqual([]);
  expect(await misfits(ben, 'phone-log')).toEqual([]);
  problems.push(...(await audit(ana, 'End')), ...(await audit(board, 'Board end')));
  // The tab that made the room counts this game, but not as one with bots (D-41).
  const counted = await marks(ana);
  expect(counted).toContain('game');
  expect(counted.filter((mark) => mark.includes('bots'))).toEqual([]);

  expect(leaks).toEqual([]);
  expect(problems).toEqual([]);
  for (const [who, count] of checked) expect(count, who).toBeGreaterThan(3);
});

test('the host picks two themes and a difficulty, and the board is dealt from them (D-28)', async ({
  browser,
}) => {
  const ana = await open(browser, PHONE);
  await enter(ana, 'Ana', null);
  const code = (await ana.getByTestId('room-code').innerText()).trim();
  const others: Page[] = [];
  for (const name of ['Ben', 'Cy', 'Di']) {
    const page = await open(browser, PHONE);
    await enter(page, name, code);
    others.push(page);
  }
  const [ben, cy, di] = others as [Page, Page, Page];
  await sit(ana, 'blue', 'hinter');
  await sit(ben, 'blue', 'guesser');
  await sit(cy, 'orange', 'hinter');
  await sit(di, 'orange', 'guesser');

  // The first theme brings a second one, which the host can change; "All words" takes both away.
  const setting = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
  const theme = (page: Page) => setting(page, en.lobby.theme);
  const second = (page: Page) => setting(page, en.lobby.secondTheme);
  await expect(theme(ana)).toHaveValue('');
  await expect(second(ana)).toHaveCount(0);
  await theme(ana).selectOption(en.lobby.themes.food);
  await expect(second(ana)).toHaveValue('transport');
  await theme(ana).selectOption(en.lobby.allWords);
  await expect(second(ana)).toHaveCount(0);
  await theme(ana).selectOption(en.lobby.themes.animals);
  await second(ana).selectOption(en.lobby.themes.tales);
  await setting(ana, en.lobby.difficulty).selectOption(en.lobby.difficulties.hard);

  // A joiner reads the choice and cannot change it.
  await expect(theme(ben)).toHaveValue('animals');
  await expect(second(ben)).toHaveValue('tales');
  await expect(second(ben)).toBeDisabled();
  await expect(ben.getByText(en.lobby.difficultyHelp.hard)).toBeVisible();
  expect(await audit(ana, 'Lobby with two themes')).toEqual([]);

  await ana.getByRole('button', { name: en.lobby.start }).click();
  await expect(ana.getByTestId('card')).toHaveCount(CARDS);
  const words = (await ana.getByTestId('card').allInnerTexts()).map((w) => /[a-z]+/.exec(w)![0]);
  const { animals, tales } = THEMES_EN;
  expect(words.filter((w) => !animals.includes(w) && !tales.includes(w))).toEqual([]);
  // On Hard each team holds words of both themes, at least three of each.
  const kinds = await kindsOn(ana);
  for (const team of ['blue', 'orange']) {
    const own = words.filter((_, i) => kinds[i] === team);
    expect(own.filter((w) => animals.includes(w)).length).toBeGreaterThanOrEqual(3);
    expect(own.filter((w) => tales.includes(w)).length).toBeGreaterThanOrEqual(3);
  }
});

test('the host ticks Christmas 2026, and the snow falls on every screen of the room (D-29)', async ({
  browser,
}) => {
  const ana = await open(browser, PHONE);
  await enter(ana, 'Ana', null);
  const code = (await ana.getByTestId('room-code').innerText()).trim();
  const others: Page[] = [];
  for (const name of ['Ben', 'Cy', 'Di']) {
    const page = await open(browser, PHONE);
    await enter(page, name, code);
    others.push(page);
  }
  const [ben, cy, di] = others as [Page, Page, Page];
  const board = await open(browser, TV);
  // The snow is a file of its own, fetched only once the box is ticked (HN-NFR-1).
  const fetched: string[] = [];
  for (const page of [ana, ben, board]) {
    page.on('request', (r) => {
      if (/ChristmasDressing/.test(r.url())) fetched.push(r.url());
    });
  }
  // The fireworks' sound is fetched with the rest, so a win sounds on time (D-33).
  const boom: number[] = [];
  board.on('response', (r) => {
    if (/christmas\/fireworks\.mp3/.test(r.url())) boom.push(r.status());
  });
  await board.goto(`./?room=${code}&view=board`);
  await expect(board.getByTestId('room-code')).toHaveText(code);

  const box = (page: Page) => page.getByRole('checkbox', { name: en.lobby.christmas });
  await expect(box(ana)).not.toBeChecked();
  await expect(box(ben)).toBeDisabled();
  for (const page of [ana, ben, board]) await expect(page.getByTestId('snowfall')).toHaveCount(0);
  expect(fetched).toEqual([]);

  // The box shows the room's setting, so it is ticked once the room says so.
  await box(ana).click();
  await expect(box(ana)).toBeChecked();
  await expect(box(ben)).toBeChecked();
  for (const page of [ana, ben, board]) await expect(page.getByTestId('snowfall')).toBeVisible();
  expect(fetched.length).toBeGreaterThan(0);
  await expect.poll(() => boom).toEqual([200]);
  // The crystals never take a tap meant for the page.
  await expect(ana.getByTestId('snowfall')).toHaveCSS('pointer-events', 'none');
  expect(await audit(ana, 'Lobby with snow')).toEqual([]);

  // It keeps falling in the game, on the phones and the Board screen.
  await sit(ana, 'blue', 'hinter');
  await sit(ben, 'blue', 'guesser');
  await sit(cy, 'orange', 'hinter');
  await sit(di, 'orange', 'guesser');
  await ana.getByRole('button', { name: en.lobby.start }).click();
  for (const page of [ana, ben, board]) {
    await expect(page.getByTestId('card')).toHaveCount(CARDS);
    await expect(page.getByTestId('snowfall')).toBeVisible();
  }

  // T-10.3: the starting team reveals a card of its own, and its character walks in on every
  // screen, Santa for Blue and the reindeer for Orange; a neutral card plays the whistle.
  const kinds = await kindsOn(ana);
  const starting = kinds.filter((k) => k === 'blue').length === 8 ? 'blue' : 'orange';
  const [hinter, guesser] = starting === 'blue' ? [ana, ben] : [cy, di];
  const watching = [ben, di, board];
  for (const page of watching) await expect(page.getByTestId('xmas-walker')).toHaveCount(0);
  await giveHint(hinter, 2);
  await reveal(guesser, kinds.indexOf(starting));
  const character = starting === 'blue' ? 'santa' : 'reindeer';
  for (const page of watching) {
    await expect(page.getByTestId('xmas-walker')).toHaveAttribute('data-character', character);
    await expect(page.getByTestId('christmas')).toHaveAttribute('data-cue', character);
  }
  await expect(board.getByTestId('xmas-walker')).toHaveCSS('pointer-events', 'none');
  await reveal(guesser, kinds.indexOf('neutral'));
  for (const page of watching) {
    await expect(page.getByTestId('christmas')).toHaveAttribute('data-cue', 'whistle');
    // The walk ends after 5 s, and the neutral card started no other.
    await expect(page.getByTestId('xmas-walker')).toHaveCount(0, { timeout: 8000 });
  }

  // The sound button, on each screen, is kept on the device.
  const sound = ben.getByRole('button', { name: en.room.sound });
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await ben.reload();
  await expect(ben.getByRole('button', { name: en.room.sound })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(board.getByRole('button', { name: en.room.sound })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await audit(board, 'Board screen at Christmas')).toEqual([]);

  // A phone shows each team's cards left as the number alone, so that the top row, at its widest
  // with the sound button, fits in every language (D-31). The Board screen has room for the word.
  const left = (page: Page) => expect(page.getByTestId('left-blue'));
  await left(ben).toHaveText(/^\S \d$/, { useInnerText: true });
  await left(board).toHaveText(/^\S \d left$/, { useInnerText: true });
  // On Ana's phone: she made the room, so her interface does not follow its words (D-19).
  const wide: string[] = [];
  for (const lang of LOCALES) {
    await ana.goto(`./?room=${code}&lang=${lang}`);
    await expect(ana.getByTestId('card')).toHaveCount(CARDS);
    await expect(ana.getByTestId('sound')).toBeVisible();
    await expect(ana.locator('html')).toHaveAttribute('lang', langTag(lang));
    wide.push(...(await tooWide(ana)).map((what) => `${lang}: ${what}`));
  }
  expect(wide).toEqual([]);

  // D-33: the other team finds all its cards and wins. On every screen Santa comes from
  // the left and the reindeer from the right; while the fireworks are up their shout is over them
  // and the snow is off; then the two go and the snow is back. Each screen notes what it shows as
  // it happens, since a look from here could come after the 5 s are over.
  await ana.goto(`./?room=${code}&lang=en`);
  await expect(ana.getByTestId('card')).toHaveCount(CARDS);
  for (const page of watching) {
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { partySeen: string[] }).partySeen = seen;
      const root = document.querySelector('[data-testid=christmas]')!;
      const one = (id: string) => document.querySelector(`[data-testid=${id}]`);
      const note = () => {
        const sky = one('fireworks');
        const line = [
          root.getAttribute('data-party'),
          [...document.querySelectorAll('[data-testid=xmas-guest]')]
            .map((guest) => guest.getAttribute('data-character'))
            .join('+'),
          one('xmas-walker') ? 'walker' : '',
          sky ? `fireworks, taps ${getComputedStyle(sky).pointerEvents}` : '',
          one('snowfall')?.classList.contains('opacity-0') ? 'snow off' : 'snow',
          one('xmas-cheer')?.textContent ?? '',
        ].join(' | ');
        if (seen.at(-1) !== line) seen.push(line);
      };
      new MutationObserver(note).observe(root, {
        attributes: true,
        childList: true,
        subtree: true,
      });
    });
  }
  const winner = other(starting);
  const [winHinter, winGuesser] = winner === 'blue' ? [ana, ben] : [cy, di];
  await giveHint(winHinter, 7);
  for (const [card, kind] of kinds.entries()) if (kind === winner) await reveal(winGuesser, card);
  const partySeen = (page: Page) =>
    page.evaluate(() => (window as unknown as { partySeen: string[] }).partySeen);
  for (const page of watching) {
    await expect(page.getByTestId('christmas')).toHaveAttribute('data-cue', 'win');
    // The whole party: 1.4 s in, 5 s of fireworks, 1.4 s out.
    await expect.poll(async () => (await partySeen(page)).at(-1)).toBe(' |  |  |  | snow | ');
    // The winning card's own walk gave way to the party, so no line of it has a walker.
    expect((await partySeen(page)).filter((line) => !line.startsWith(' '))).toEqual([
      'in | santa+reindeer |  |  | snow | ',
      `show | santa+reindeer |  | fireworks, taps none | snow off | ${en.room.hurray}`,
      'out | santa+reindeer |  |  | snow | ',
    ]);
  }
});

test('a guest’s interface follows the language of the room’s words, the host’s does not (D-19)', async ({
  browser,
}) => {
  const ana = await open(browser, PHONE);
  await enter(ana, 'Ana', null);
  const code = (await ana.getByTestId('room-code').innerText()).trim();
  const words = ana.getByLabel(en.lobby.wordLang);
  const shows = async (page: Page, lang: string) => {
    await expect(page.locator('html')).toHaveAttribute('lang', langTag(lang));
    // In Hebrew the code is walled off by marks nobody sees (`bidi.ts`).
    const title = async () =>
      (await page.getByRole('heading', { level: 1 }).innerText()).replace(/[\u2066-\u2069]/g, '');
    await expect.poll(title).toBe(locale(lang).room.title.replace('{{code}}', code));
  };

  // The link is in the host's language; the words are changed after it was sent.
  const ben = await open(browser, PHONE);
  await ben.goto(`./?room=${code}&lang=en`);
  // A checked list asks for nothing; any other asks for help, by email (HN-I18N-6).
  const help = (page: Page, lang: string) =>
    page.getByRole('link', { name: locale(lang).lobby.improveList });
  await expect(help(ana, 'en')).toHaveCount(0);
  await words.selectOption('uk');
  await expect(words).toHaveValue('uk');
  await expect(help(ana, 'en')).toHaveAttribute(
    'href',
    /^mailto:hello@oursharedcode\.com\?subject=.*%5Buk%5D$/,
  );
  await ben.getByLabel(en.home.name).fill('Ben');
  await ben.getByRole('button', { name: en.home.join }).click();
  await shows(ben, 'uk');
  await shows(ana, 'en');
  await expect(help(ben, 'uk')).toBeVisible();

  // A refresh opens in it at once, before the room answers.
  await expect(ben).toHaveURL(/[?&]lang=uk\b/);
  await ben.reload();
  await shows(ben, 'uk');

  // Each change in the lobby is followed, right to left too, and the page still fits.
  await words.selectOption('he');
  await shows(ben, 'he');
  await expect(ben.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(await tooWide(ben)).toEqual([]);
  expect(await audit(ben, 'A guest’s lobby in Hebrew')).toEqual([]);
  await ana.reload();
  await expect(words).toHaveValue('he');
  await shows(ana, 'en');

  // It was the room's language, not a choice of Ben's: once out of the room, it is not kept.
  await ben.getByRole('button', { name: locale('he').room.leave }).click();
  await expect(ben).not.toHaveURL(/lang=|room=/);
  await ben.reload();
  await expect(ben.getByLabel(en.home.name)).toBeVisible();
});

test('three people and a bot play a game; one leaves, and the other two play a team of bots (T-6.8)', async ({
  browser,
}) => {
  // The bots take their time, as people do (HN-BOT-5), and the second game is theirs to lengthen.
  test.setTimeout(300_000);
  const leaks: string[] = [];
  const checked = new Map<string, number>();
  const problems: string[] = [];
  const aimedAt = en.game.aimedAt.replace('{{cards}}', '');
  const botName = en.lobby.bot.replace('{{level}}', en.lobby.botLevels.normal);

  const ana = await open(browser, PHONE);
  const ben = await open(browser, PHONE);
  const cy = await open(browser, PHONE);
  const game = {
    ana: followGame(ana, 'Ana', leaks),
    ben: followGame(ben, 'Ben', leaks),
    cy: followGame(cy, 'Cy', leaks),
  };
  watchForLeaks(ben, 'Ben', leaks, checked);
  watchForLeaks(cy, 'Cy', leaks, checked);

  // Ana's phone has a share sheet, which notes what it is given. Cy's browser has none (D-40).
  await ana.addInitScript(() => {
    const given: ShareData[] = [];
    Object.assign(window, { given });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: (data: ShareData) => {
        given.push(data);
        return Promise.resolve();
      },
    });
  });
  const givenToSheet = () =>
    ana.evaluate(() => (window as unknown as { given: ShareData[] }).given);

  // ── Lobby: Blue is two people. Orange is a person who guesses and a bot who gives the hints.
  await enter(ana, 'Ana', null);
  const code = (await ana.getByTestId('room-code').innerText()).trim();
  const roomLink = await ana.getByTestId('join-link').innerText();
  const gameAddress = roomLink.replace(/room=[A-Z]+&?/, '').replace(/\?$/, '');
  // Share gives the sheet the room's link, beside Copy link.
  await ana.getByTestId('share-room').click();
  expect(await givenToSheet()).toEqual([
    {
      title: en.app.name,
      text: `${en.app.name} · ${en.room.title.replace('{{code}}', code)}`,
      url: roomLink,
    },
  ]);
  await expect(ana.getByRole('button', { name: en.lobby.copy })).toBeVisible();
  await enter(ben, 'Ben', code);
  await enter(cy, 'Cy', code);
  await expect(cy.getByRole('button', { name: en.lobby.copy })).toBeVisible();
  await expect(cy.getByTestId('share-room')).toHaveCount(0);
  await sit(ana, 'blue', 'hinter');
  await sit(ben, 'blue', 'guesser');
  await sit(cy, 'orange', 'guesser');
  const start = ana.getByRole('button', { name: en.lobby.start });
  const addBot = ana.getByRole('button', { name: en.lobby.addBot });
  await expect(start).toBeDisabled();
  // Only the Orange Hinter's seat is open to a bot: a bot never guesses beside people (HN-ROOM-2).
  await expect(addBot).toHaveCount(1);
  await addBot.click();
  for (const page of [ana, ben, cy]) {
    await expect(page.getByTestId('team-orange').getByText(botName, { exact: true })).toBeVisible();
  }

  // The people play right: the game is followed on Ana's page, which has the map. Blue opens one
  // card in each of its first two turns, and all its cards in the third.
  let blueTurns = 0;
  const blue: Moves = {
    'blue/hint': (now) => giveHint(ana, ++blueTurns < 3 ? 1 : hiddenOf(now, 'blue').length),
    'blue/guess': (now) =>
      openedNow(now) < now.hint!.count
        ? reveal(ben, hiddenOf(now, 'blue')[0]!)
        : ben.getByTestId('end-turn').click(),
  };

  // ── Game 1: the bot hints and Cy guesses, so Orange opens one card a turn and Blue wins.
  await start.click();
  for (const page of [ana, ben, cy]) await expect(page.getByTestId('card')).toHaveCount(CARDS);
  await playToEnd(game.ana, {
    ...blue,
    'orange/guess': async (now) => {
      if (openedNow(now) > 0) return cy.getByTestId('end-turn').click();
      // The bot's hint is on Cy's screen, and nothing says which cards it is for.
      await expect(cy.getByTestId('hint')).toContainText(now.hint!.word);
      await expect(cy.getByTestId('phone-log')).not.toContainText(aimedAt);
      await reveal(cy, hiddenOf(now, 'orange')[0]!);
    },
  });
  for (const page of [ana, ben, cy]) {
    await expect(page.getByTestId('turn')).toHaveAttribute('data-winner', 'blue');
  }
  // At the end each of the bot's hints shows the cards it was aimed at, on every phone (HN-BOT-8).
  await expectAims(ana, game.ana(), ['orange'], aimedAt);
  await expectAims(ben, game.ben(), ['orange'], aimedAt);
  await expectAims(cy, game.cy(), ['orange'], aimedAt);
  expect(await misfits(cy, 'phone-log')).toEqual([]);
  problems.push(...(await audit(cy, 'End, with what the bot aimed at')));

  // After a game every player can pass the game on, by its own address and not the room's. Ana's
  // sheet is given it; Cy's browser, with no sheet, copies it and says so.
  await ana.getByTestId('share-game').click();
  expect((await givenToSheet()).at(-1)).toEqual({
    title: en.app.name,
    text: `${en.app.name}: ${en.app.tagline}`,
    url: gameAddress,
  });
  await expect(ana.getByTestId('share-game')).toHaveText(en.game.share);
  await cy.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await cy.getByTestId('share-game').click();
  await expect(cy.getByTestId('share-game')).toHaveText(en.lobby.copied);
  expect(await cy.evaluate(() => navigator.clipboard.readText())).toBe(gameAddress);
  expect(gameAddress).not.toContain(code);
  // Both taps and the game with bots are counted, the bots by the tab that made the room (D-41),
  // and that each player began the game and finished it by their own (D-42).
  const played = ['withbots-several-started', 'withbots-several-finished'];
  expect(await marks(ana)).toEqual(
    expect.arrayContaining(['share-room', 'share-game', 'bots-several', ...played]),
  );
  expect(await marks(cy)).toEqual(expect.arrayContaining(['share-game', ...played]));
  expect(await marks(cy)).not.toContain('bots-several');
  expect(await misfits(cy, 'phone-log')).toEqual([]);

  // ── Play again: the room is back in the Lobby with its seats, the bot's too. Cy leaves, and a
  // bot may now guess for Orange.
  await ana.getByTestId('rematch').click();
  for (const page of [ana, ben, cy]) await expect(page.getByTestId('card')).toHaveCount(0);
  const orange = ana.getByTestId('team-orange');
  await expect(orange.getByText(botName, { exact: true })).toHaveCount(1);
  await expect(addBot).toHaveCount(0);
  await cy.getByRole('button', { name: en.room.leave, exact: true }).click();
  await expect(orange).not.toContainText('Cy');
  expect(await marks(cy)).not.toContain('withbots-several-left');
  await expect(start).toBeDisabled();
  await expect(addBot).toHaveCount(1);
  await addBot.click();
  for (const page of [ana, ben]) {
    await expect(page.getByTestId('team-orange').getByText(botName, { exact: true })).toHaveCount(
      2,
    );
  }

  // ── Game 2: two people against two bots, who hint and guess with nobody's help. Either team
  // may win: the bots can find their cards first, or open the trap.
  blueTurns = 0;
  await start.click();
  for (const page of [ana, ben]) await expect(page.getByTestId('card')).toHaveCount(CARDS);
  await playToEnd(game.ana, blue);
  const winner = game.ana()!.winner!;
  expect(winner).toMatch(/^(blue|orange)$/);
  for (const page of [ana, ben]) {
    await expect(page.getByTestId('turn')).toHaveAttribute('data-winner', winner);
  }
  await expectAims(ana, game.ana(), ['orange'], aimedAt);
  await expectAims(ben, game.ben(), ['orange'], aimedAt);
  // Every turn of the bots opened a card, and it was a bot that opened it.
  const orangeTurns = game.ana()!.log.filter((entry) => entry.team === 'orange');
  expect(orangeTurns.map((entry) => entry.reveals.length > 0)).not.toContain(false);
  expect(await misfits(ben, 'phone-log')).toEqual([]);
  problems.push(...(await audit(ana, 'End of a game against bots')));

  expect(leaks).toEqual([]);
  expect(problems).toEqual([]);
  for (const [who, count] of checked) expect(count, who).toBeGreaterThan(3);
});
