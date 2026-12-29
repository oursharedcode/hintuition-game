// SPDX-License-Identifier: AGPL-3.0-only
//
// The Game, End and Board screens in every interface language, with that language's own cards
// (T-7.4, HN-UI-4): on a 360×640 phone, on the same phone turned sideways (T-5.6) and on a
// TV, nothing is cut, spilled or scrolled.
//
// One real game is played, in English, and what the server sent each screen is kept. Those
// messages are then shown again in each language, with its widest words on the cards and the two
// that reach highest and lowest, its widest as the hint, both teams' colours, the timer running
// and Christmas on: the fullest these screens get. The host's lobby is looked at too. So a
// language is judged on its worst board, not on a lucky deal. `LANGS=ta,te` checks those
// languages alone.

import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  expect,
  test,
  type Browser,
  type BrowserContextOptions,
  type Page,
  type WebSocketRoute,
} from '@playwright/test';
import { WORD_LISTS } from '../apps/worker/src/words/index.ts';
import { langTag, UI_LANGS } from '../packages/shared/src/index.ts';
import type { RoomView } from '../packages/shared/src/index.ts';
import { cutLists, cutText, misfits, notSideways, tooWide } from './misfits.ts';

const LOCALE_DIR = resolve(import.meta.dirname, '../apps/client/src/i18n');
const locale = (code: string) =>
  JSON.parse(readFileSync(resolve(LOCALE_DIR, `${code}.json`), 'utf8'));
const en = locale('en');

/** Every interface language with a text file, or those that `LANGS` names. */
const LOCALES =
  process.env.LANGS?.split(',') ??
  readdirSync(LOCALE_DIR)
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -'.json'.length));

const PHONE = { width: 360, height: 640 };
const SIDEWAYS = { width: 640, height: 360 };
const TV = { width: 960, height: 540 };
const HINT = 'Zyxwq';
const SOCKET = /\/rooms\/[A-Z]{5}\/ws/;

type Who = 'hinter' | 'guesser' | 'board';
const WHO: readonly Who[] = ['hinter', 'guesser', 'board'];
/** The one box of each screen that may scroll. */
const SCROLLER = { hinter: 'phone-log', guesser: 'phone-log', board: 'board-log-scroll' };

/** The moments of a game that look different, in the order they are played. */
const MOMENTS = ['hinting', 'refused', 'warned', 'guessing', 'picked', 'won', 'trapped'] as const;
type Moment = (typeof MOMENTS)[number];
type Script = Record<Exclude<Moment, 'refused' | 'warned' | 'trapped'>, Record<Who, RoomView>>;
/** What the Hinter reads in place of a new state: a word refused, or not known to the bot. */
const TOLD: readonly Moment[] = ['refused', 'warned'];

async function open(browser: Browser, size: typeof PHONE, more: BrowserContextOptions = {}) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce', ...more });
  // As on a phone, the browser has a share sheet, so the Lobby shows its Share button too (D-40).
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: () => Promise.resolve(),
    });
  });
  return context.newPage();
}

/** The newest room the server has sent this page. */
function follow(page: Page): () => RoomView {
  let room: RoomView | null = null;
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t === 'state') room = message.room;
    }),
  );
  return () => room!;
}

/** Blue's and Orange's places changed, in every seat, card, turn and id of a room. */
const otherColour = (room: RoomView): RoomView =>
  JSON.parse(
    JSON.stringify(room).replace(/\b(blue|orange)\b/g, (team) =>
      team === 'blue' ? 'orange' : 'blue',
    ),
  );

/** Plays a game with four phones and a Board screen, and keeps what three of them were shown. */
async function record(browser: Browser) {
  const phones: Page[] = [];
  for (let i = 0; i < 4; i++) phones.push(await open(browser, PHONE));
  const [ana, ben, cy, di] = phones as [Page, Page, Page, Page];
  const board = await open(browser, TV);
  const seen = new Map([...phones, board].map((page) => [page, follow(page)]));

  let code = '';
  for (const [page, name, team, role] of [
    [ana, 'Ana', 'blue', 'hinter'],
    [ben, 'Ben', 'blue', 'guesser'],
    [cy, 'Cy', 'orange', 'hinter'],
    [di, 'Di', 'orange', 'guesser'],
  ] as const) {
    await page.goto(code ? `./?room=${code}` : './');
    await page.getByLabel(en.home.name).fill(name);
    await page.getByRole('button', { name: code ? en.home.join : en.home.create }).click();
    await page.getByRole('button', { name: en.lobby.sit[team][role] }).click();
    await expect(page.getByTestId(`team-${team}`)).toContainText(name);
    if (code) continue;
    code = (await page.getByTestId('room-code').innerText()).trim();
    // Before the others come. When four pages of one browser fetch the Christmas file in the same
    // moment, Chromium on Windows sometimes sends nothing for ten seconds or more.
    await page.getByLabel(en.lobby.christmas).click();
    await expect(page.getByTestId('sound')).toBeVisible();
  }
  await board.goto(`./?room=${code}&view=board`);
  await expect(ana.getByTestId('team-orange')).toContainText('Di');
  await ana.getByRole('button', { name: en.lobby.start }).click();
  await expect(board.getByTestId('card')).toHaveCount(20);

  const starting = (await board.getByTestId('turn').getAttribute('data-turn'))!;
  const [hinter, guesser] = starting === 'blue' ? [ana, ben] : [cy, di];
  const screens = { hinter, guesser, board };
  const keep = () =>
    Object.fromEntries(
      WHO.map((who) => {
        const room = seen.get(screens[who])!();
        return [who, starting === 'blue' ? room : otherColour(room)];
      }),
    ) as Record<Who, RoomView>;
  const everyone = async (check: (room: RoomView) => boolean) => {
    for (const who of WHO) await expect.poll(() => check(seen.get(screens[who])!())).toBe(true);
  };

  await everyone((room) => room.game?.phase === 'hint');
  const hinting = keep();
  const own = hinting.hinter.game!.map.flatMap((kind, i) => (kind === 'blue' ? [i] : []));

  await hinter.getByTestId('hint-word').fill(HINT);
  for (let n = 1; n < 9; n++) await hinter.getByRole('button', { name: en.game.more }).click();
  await hinter.getByRole('button', { name: en.game.send }).click();
  await everyone((room) => room.game?.phase === 'guess');
  const pick = (card: number) => guesser.getByTestId('card').nth(card).click();
  /** Reveals the picked card. */
  const reveal = async (card: number) => {
    await guesser.getByTestId('reveal').click();
    await everyone((room) => room.game!.revealed[card] !== null);
  };
  // Two cards found, so the history has more than the hint in it.
  for (const card of own.slice(0, 2)) {
    await pick(card);
    await reveal(card);
  }
  const guessing = keep();
  await pick(own[2]!);
  await expect(guesser.getByTestId('reveal')).toBeEnabled();
  const picked = keep();
  await reveal(own[2]!);
  for (const card of own.slice(3)) {
    await pick(card);
    await reveal(card);
  }
  await everyone((room) => room.game!.phase === 'over');
  const won = keep();

  const sessions = {
    hinter: await hinter.context().storageState(),
    guesser: await guesser.context().storageState(),
    board: undefined,
  };
  const { seats } = hinting.hinter;
  const hinterId = seats.find((s) => s.team === 'blue' && s.role === 'hinter')!.playerId!;
  for (const page of seen.keys()) await page.context().close();
  return { code, script: { hinting, guessing, picked, won } satisfies Script, sessions, hinterId };
}

/**
 * The hardest words of a list, as this browser draws them on a card: the widest first, and last
 * the two whose marks reach highest and lowest.
 */
const hardest = (page: Page, words: readonly string[], lang: string, count: number) =>
  page.evaluate(
    ([words, lang, count]) => {
      const probe = document.body.appendChild(document.createElement('span'));
      const pen = document.createElement('canvas').getContext('2d')!;
      probe.lang = lang;
      probe.style.cssText = 'position:absolute;white-space:nowrap;font-weight:600;font-size:22px';
      const sized = words.map((word) => {
        probe.textContent = word;
        pen.font = getComputedStyle(probe).font;
        const ink = pen.measureText(word);
        return {
          word,
          width: probe.getBoundingClientRect().width,
          up: ink.actualBoundingBoxAscent,
          down: ink.actualBoundingBoxDescent,
        };
      });
      probe.remove();
      const most = (by: 'width' | 'up' | 'down') => [...sized].sort((a, b) => b[by] - a[by]);
      const ends = new Set([most('up')[0]!.word, most('down')[0]!.word]);
      const wide = most('width').flatMap(({ word }) => (ends.has(word) ? [] : [word]));
      return [...wide.slice(0, count - ends.size), ...ends];
    },
    [words, lang, count] as const,
  );

/** Three screens that show what they are told, in place of a room. */
async function stage(browser: Browser, { code, script, sessions }: Recording) {
  const room = Object.fromEntries(WHO.map((who) => [who, script.hinting[who]]));
  const sockets = new Map<Who, WebSocketRoute>();
  const pages = {} as Record<Who, Page>;
  for (const who of WHO) {
    const page = await open(browser, who === 'board' ? TV : PHONE, {
      storageState: sessions[who],
    });
    await page.routeWebSocket(SOCKET, (socket) => {
      sockets.set(who, socket);
      socket.send(JSON.stringify({ t: 'state', room: room[who] }));
    });
    pages[who] = page;
  }
  return {
    pages,
    /** What a screen gets when it opens, and now if it is open. */
    show(who: Who, next: RoomView) {
      room[who] = next;
      sockets.get(who)?.send(JSON.stringify({ t: 'state', room: next }));
    },
    refuse: (code: string, card: number) =>
      sockets.get('hinter')!.send(JSON.stringify({ t: 'error', code, msg: '', card })),
    warn: () => sockets.get('hinter')!.send(JSON.stringify({ t: 'hintWarning', word: HINT })),
    async load(lang: string) {
      sockets.clear();
      await Promise.all(
        WHO.map((who) =>
          pages[who].goto(`./?room=${code}&lang=${lang}${who === 'board' ? '&view=board' : ''}`),
        ),
      );
    },
    close: () => Promise.all(WHO.map((who) => pages[who].context().close())),
  };
}

type Recording = Awaited<ReturnType<typeof record>>;

/** The refusal with the longest text in this language: all of them share one box. */
const longestRefusal = (texts: typeof en): string =>
  Object.entries(texts.game.error as Record<string, string>).sort(
    ([, a], [, b]) => b.length - a.length,
  )[0]![0];

/** Done when the language before has loaded. */
let loading: Promise<void> = Promise.resolve();

async function problemsIn(lang: string, browser: Browser, recording: Recording) {
  const { words: list } = UI_LANGS.find((l) => l.code === lang)!;
  const texts = locale(lang);
  const show = await stage(browser, recording);
  const { pages } = show;
  const problems: string[] = [];

  /** A recorded room as this language's host would have it. */
  const dressed = (moment: Moment, who: Who, colour: string, words: string[]): RoomView => {
    const from =
      moment === 'refused' || moment === 'warned'
        ? 'hinting'
        : moment === 'trapped'
          ? 'won'
          : moment;
    const kept = recording.script[from][who];
    const room = structuredClone(colour === 'blue' ? kept : otherColour(kept));
    const game = room.game!;
    const [hint, ...cards] = words;
    game.words = cards;
    room.settings.lang = list as RoomView['settings']['lang'];
    room.settings.hintSec = room.settings.guessSec = 60;
    if (game.phase !== 'over') game.timerEndsAt = Date.now() + 60_000;
    if (game.hint) game.hint.word = hint!;
    for (const entry of game.log) entry.word = hint!;
    if (moment === 'trapped') game.endReason = 'trap';
    // The Hinter's phone is the host's too, for the rematch buttons.
    if (who === 'hinter') room.hostPlayerId = recording.hinterId;
    return room;
  };

  // A first load with the recorded words, to measure this language's own in its own font. A guest's
  // interface follows the room's language, so the room has it from the start (D-19).
  for (const who of WHO) {
    const room = structuredClone(recording.script.hinting[who]);
    room.settings.lang = list as RoomView['settings']['lang'];
    show.show(who, room);
  }
  // One language loads at a time: with many pages asking at once, the laptop now and then holds
  // their traffic for 10 s and more.
  const load = async () => {
    await show.load(lang);
    for (const who of WHO) await expect(pages[who].getByTestId('card')).toHaveCount(20);
  };
  const loaded = loading.then(load);
  loading = loaded.catch(() => {});
  await loaded;
  const all = WORD_LISTS[list as keyof typeof WORD_LISTS].words;
  const words = await hardest(pages.hinter, all, langTag(list), 21);

  // The lobby as its host sees it, with the lists that move a player. A lobby may scroll down.
  const lobby = structuredClone(recording.script.hinting.hinter);
  delete lobby.game;
  lobby.hostPlayerId = recording.hinterId;
  lobby.settings.lang = list as RoomView['settings']['lang'];
  show.show('hinter', lobby);
  await expect(pages.hinter.getByRole('button', { name: texts.lobby.start })).toBeVisible();
  const inLobby = [...(await tooWide(pages.hinter)), ...(await cutLists(pages.hinter))];
  problems.push(...inLobby.map((what) => `${lang} lobby: ${what}`));

  const phones = ['hinter', 'guesser'] as const;
  for (const [held, colour] of [
    ['upright', 'blue'],
    ['upright', 'orange'],
    ['sideways', 'blue'],
    ['sideways', 'orange'],
  ] as const) {
    const sideways = held === 'sideways';
    if (sideways) for (const who of phones) await pages[who].setViewportSize(SIDEWAYS);
    for (const moment of MOMENTS) {
      const shown = sideways ? phones : WHO;
      for (const who of shown) show.show(who, dressed(moment, who, colour, words));
      if (moment === 'refused') show.refuse(longestRefusal(texts), 0);
      if (moment === 'warned') show.warn();
      await Promise.all(
        shown.map(async (who) => {
          const page = pages[who];
          await expect(page.locator('html')).toHaveAttribute('lang', langTag(lang));
          await expect(page.getByTestId('turn')).toHaveAttribute('data-turn', colour);
          await expect(page.getByTestId('card').first()).toHaveText(new RegExp(words[1]!));
          // It goes with the moment it is about, or it would squeeze the board of the next one.
          const told = who === 'hinter' && TOLD.includes(moment);
          await expect(page.getByRole('alert')).toHaveCount(told ? 1 : 0);
          if (told)
            await expect(page.getByTestId('send-anyway')).toHaveCount(moment === 'warned' ? 1 : 0);
          const found = [...(await misfits(page, SCROLLER[who])), ...(await cutText(page))];
          if (sideways) found.push(...(await notSideways(page)));
          problems.push(
            ...found.map((what) => `${lang} ${held} ${colour} ${moment} ${who}: ${what}`),
          );
        }),
      );
    }
  }
  await show.close();
  return problems;
}

// A trace of 800 screens takes longer than the test, and its failures name themselves.
test.use({ trace: 'off' });

test('every language’s game fits a phone, upright and sideways, and a TV, with its widest words (T-7.4, T-5.6)', async ({
  browser,
}) => {
  // About a minute; three and more when the laptop runs slowly to spare its battery.
  test.setTimeout(480_000);
  const recording = await record(browser);
  const waiting = [...LOCALES];
  const problems: string[] = [];
  const worker = async () => {
    for (let lang = waiting.shift(); lang; lang = waiting.shift())
      problems.push(...(await problemsIn(lang, browser, recording)));
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  expect(problems.sort()).toEqual([]);
});
