// SPDX-License-Identifier: AGPL-3.0-only
//
// Films one stretch of a scene, frame by frame. The phone runs the real client, and so does the
// TV, as a Board screen; this file plays the room server for it, through the game's own rules. The
// page's clock is stepped by hand, and so is each CSS animation, so a frame may take as long as it
// likes and the clip is still smooth.

import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium, type CDPSession, type Page } from '@playwright/test';
import { viewFor, type ClientMessage, type Room, type Viewer } from '@hintuition/shared';
import { FPS, moved, type Clip, type Scene } from './clips.ts';
import { BANGS_AT } from './fireworks.ts';
import { STAGE, stagePage } from './stage.ts';

/** Never looked up: every request is answered below. */
export const SITE = 'https://clip.test';

/** On Windows the graphics chip draws: with four browsers at work that is 1.7 times as fast. */
const DRAWING =
  process.platform === 'win32'
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
    : [];

/** A sound in the clip: one the game plays is known by its file's size, any other by its name. */
export interface Heard {
  /** The second of the scene. */
  at: number;
  what: number | 'tap' | 'key' | 'hint' | 'right' | 'win' | 'bells' | 'fireworks.mp3';
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
};

/** Runs in every frame before its page: a socket and a loudspeaker this file works. */
function standIns(): void {
  const w = window as unknown as Record<string, unknown>;
  w['WebSocket'] = class {
    static OPEN = 1;
    readyState = 0;
    sent: string[] = [];
    constructor() {
      w['socket'] = this;
    }
    send(text: string) {
      this.sent.push(text);
    }
    close() {
      this.readyState = 3;
    }
  };
  w['heard'] = [];
  w['AudioContext'] = class {
    state = 'running';
    destination = {};
    resume = () => Promise.resolve();
    decodeAudioData = (bytes: ArrayBuffer) => Promise.resolve({ size: bytes.byteLength });
    createBufferSource = () => ({
      buffer: { size: 0 },
      connect: () => undefined,
      stop: () => undefined,
      start() {
        (w['heard'] as number[]).push(this.buffer.size);
      },
    });
  };
}

interface Phone extends Window {
  socket: {
    readyState: number;
    sent: string[];
    onopen(event: object): void;
    onmessage(event: { data: string }): void;
  };
  heard: number[];
}
interface Stage extends Window {
  fingers: { at: number; x: number; y: number }[];
  drawStage(t: number): void;
  started: WeakMap<Animation, number>;
  ended: WeakSet<Animation>;
}

/** Lets React finish what it has to do. The page's own timers stand still, so messages count. */
const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const { port1, port2 } = new MessageChannel();
        let left = 12;
        port1.onmessage = () => (left-- > 0 ? port2.postMessage(0) : done());
        port2.postMessage(0);
      }),
  );

/** Puts every animation of the phone where the page's clock says it is. */
const animate = (page: Page) =>
  page.evaluate(() => {
    const stage = window as unknown as Stage;
    stage.started ??= new WeakMap();
    stage.ended ??= new WeakSet();
    const phone = (document.getElementById('game') as HTMLIFrameElement | null)?.contentWindow;
    if (!phone) return;
    const now = phone.performance.now();
    for (const animation of phone.document.getAnimations()) {
      if (stage.ended.has(animation)) continue;
      if (!stage.started.has(animation)) stage.started.set(animation, now);
      const at = now - stage.started.get(animation)!;
      if (at >= Number(animation.effect?.getComputedTiming().endTime ?? 0)) {
        stage.ended.add(animation);
        animation.finish();
      } else {
        animation.pause();
        animation.currentTime = at;
      }
    }
    // A card is edge-on when it starts to turn, so its word is measured as having no width and is
    // drawn too wide until the turn ends (components/FitText.tsx). Here it is measured again.
    for (const card of phone.document.querySelectorAll('[data-testid=card]')) {
      if (card.getAnimations().length > 0) card.dispatchEvent(new Event('animationend'));
    }
  });

const phonePage = (page: Page) =>
  page.frames().find((frame) => frame.parentFrame() === page.mainFrame())!;

/** Films the frames `from` to `to` (not included) of a scene, as `<dir>/<frame of the clip>.jpg`. */
export async function film(
  clip: Clip,
  scene: Scene,
  start: number,
  frames: { from: number; to: number },
  client: string,
  dir: string,
): Promise<Heard[]> {
  const tv = scene.name === 'tv';
  /** The real game is on the stage, on a phone or on the TV; a title has none. */
  const game = tv || Boolean(scene.player);
  const browser = await chromium.launch({ args: DRAWING });
  try {
    const context = await browser.newContext({
      viewport: { width: STAGE.w, height: STAGE.h },
      deviceScaleFactor: 2,
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const faults: string[] = [];
    page.on('pageerror', (error) => faults.push(error.message));
    await context.addInitScript(standIns);
    const code = clip.room.code;
    await context.addInitScript(
      ([key, session, lang]) => {
        localStorage.setItem(key!, session!);
        localStorage.setItem('hintuition.name', 'x');
        localStorage.setItem('hintuition.lang', lang!);
      },
      [
        `hintuition.room.${code}`,
        JSON.stringify({ code, playerId: scene.player ?? '', token: 'x'.repeat(43) }),
        clip.lang,
      ] as const,
    );
    await context.route('**/*', (route) => {
      const { origin, pathname } = new URL(route.request().url());
      if (origin !== SITE) return route.abort();
      // The room server is this site here, so the visitor counter's beacon (D-34) comes to it. It
      // gets that server's empty answer, and nothing is counted.
      if (route.request().method() !== 'GET') return route.fulfill({ status: 204 });
      if (pathname === '/stage') {
        // A Board screen's address, as the TV page opens it (D-25).
        const phone = `/hintuition/?room=${code}&lang=${clip.lang}${tv ? '&view=board' : ''}`;
        const body = stagePage(clip, scene, start, phone);
        return route.fulfill({ contentType: TYPES['.html']!, body });
      }
      const file = pathname.replace(/^\/hintuition\//, '') || 'index.html';
      const contentType = TYPES[extname(file)] ?? 'application/octet-stream';
      return route.fulfill({ contentType, body: readFileSync(`${client}/${file}`) });
    });

    const T0 = Date.UTC(2026, 11, 31, 20);
    await page.clock.install({ time: T0 });
    await page.goto(`${SITE}/stage`, { waitUntil: 'networkidle' });

    let room: Room = clip.room;
    const { christmas } = room.settings;
    // The TV gets what a Board screen gets from the room server: no map and no marked cards.
    const viewer: Viewer = tv
      ? { kind: 'board' }
      : { kind: 'player', playerId: scene.player ?? '' };
    const tell = () =>
      phonePage(page).evaluate(
        (data) => (window as unknown as Phone).socket.onmessage({ data }),
        JSON.stringify({ t: 'state', room: viewFor(room, viewer) }),
      );
    if (game) {
      // On a busy computer the network falls quiet before the client has started.
      await phonePage(page).waitForFunction(() => 'socket' in window);
      await phonePage(page).evaluate(() => {
        const { socket } = window as unknown as Phone;
        socket.readyState = 1;
        socket.onopen({});
      });
      await tell();
      // The Christmas parts of the client are files of their own, which come a little later.
      const last = christmas ? '[data-testid=snowfall]' : '[data-testid=card]';
      await phonePage(page).waitForSelector(last, { state: 'attached' });
      await page.waitForLoadState('networkidle');
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.clock.pauseAt(T0 + 60_000);

    const heard: Heard[] = [];
    if (tv) {
      // The hint rings again as it shows on the TV.
      heard.push({ at: 0.15, what: 'hint' });
    } else if (!game) {
      heard.push(
        scene.night ? { at: BANGS_AT, what: 'fireworks.mp3' } : { at: 0.1, what: 'bells' },
      );
    }
    const steps = [...scene.steps];
    const typing: { at: number; letter: string }[] = [];
    const aimed = new Set<object>();
    const camera: CDPSession = await context.newCDPSession(page);
    const first = -Math.round((scene.before ?? 0) * FPS);
    let owed = 0;
    for (let frame = first; frame < frames.to; frame++) {
      const t = frame / FPS;
      const due = t + 0.001;
      for (const step of steps) {
        if (!('tap' in step) || aimed.has(step) || step.at - 0.4 > due) continue;
        aimed.add(step);
        const box = await phonePage(page).locator(step.tap).boundingBox();
        if (!box) throw new Error(`Nothing to tap at ${step.at}: ${step.tap}`);
        const finger = { at: step.at, x: box.x + box.width / 2, y: box.y + box.height * 0.6 };
        await page.evaluate((f) => (window as unknown as Stage).fingers.push(f), finger);
      }
      while (steps[0] && steps[0].at <= due) {
        const step = steps.shift()!;
        if ('tap' in step) {
          const finger = await page.evaluate(
            (at) => (window as unknown as Stage).fingers.find((f) => f.at === at)!,
            step.at,
          );
          await page.mouse.click(finger.x, finger.y);
          heard.push({ at: step.at, what: 'tap' });
        } else if ('type' in step) {
          [...step.type].forEach((letter, i) =>
            typing.push({ at: step.at + i * step.every, letter }),
          );
        } else {
          room = moved(room, step.player, step.move);
          await tell();
        }
      }
      while (typing[0] && typing[0].at <= due) {
        const { at, letter } = typing.shift()!;
        await page.keyboard.insertText(letter);
        heard.push({ at, what: 'key' });
      }

      // A Board screen sends nothing, so only a phone has moves here.
      if (scene.player) {
        await settle(page);
        const sent = await phonePage(page).evaluate(() =>
          (window as unknown as Phone).socket.sent.splice(0),
        );
        for (const text of sent) {
          const message = JSON.parse(text) as ClientMessage;
          if (!['hint', 'suggest', 'reveal', 'endTurn'].includes(message.t)) continue;
          if (message.t === 'hint') heard.push({ at: t, what: 'hint' });
          room = moved(room, scene.player, message as Parameters<typeof moved>[2]);
          // At Christmas the game has sounds of its own for a right card and a win.
          if (message.t === 'reveal' && !christmas) {
            heard.push({ at: t, what: room.game?.winner ? 'win' : 'right' });
          }
          await tell();
          await settle(page);
        }
      }

      owed += (1000 / FPS) * (scene.fast && t < scene.fast.until ? scene.fast.times : 1);
      const whole = Math.floor(owed);
      owed -= whole;
      await page.clock.runFor(whole);
      if (game) {
        await settle(page);
        await animate(page);
        const sounds = await phonePage(page).evaluate(() =>
          (window as unknown as Phone).heard.splice(0),
        );
        for (const what of sounds) heard.push({ at: t, what });
      }
      if (faults.length > 0) throw new Error(`${scene.name} at ${t}: ${faults.join('; ')}`);
      if (frame < frames.from) continue;
      await page.evaluate((at) => (window as unknown as Stage).drawStage(at), t);
      const shot = await camera.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 96,
        clip: { x: 0, y: 0, width: STAGE.w, height: STAGE.h, scale: 2 },
      });
      const name = String(Math.round(start * FPS) + frame).padStart(4, '0');
      writeFileSync(`${dir}/${name}.jpg`, Buffer.from(shot.data, 'base64'));
    }
    const whole = frames.to >= Math.round(scene.sec * FPS);
    if (scene.name === 'guesser' && whole && !room.game?.winner) {
      throw new Error('The scene ends and the round is not won: a tap did nothing');
    }
    return heard;
  } finally {
    await browser.close();
  }
}
