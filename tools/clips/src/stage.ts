// SPDX-License-Identifier: AGPL-3.0-only
//
// The page a clip is filmed on: 540 × 960 px, drawn at twice that. It holds the title, the
// closing, the captions and, in the middle, the phone or the TV with the real game. Everything on
// it is set from the second of the scene, so each frame can be drawn on its own.

import qrcode from 'qrcode-generator';
import { TV_HEIGHT, TV_WIDTH } from '../../../apps/client/src/net/tv.ts';
import type { Clip, Scene } from './clips.ts';
import { BURSTS, drawSky } from './fireworks.ts';

export const STAGE = { w: 540, h: 960 } as const;
/** The room below the phone is where phones put a video app's own buttons. */
export const PHONE = { x: 75, y: 168, w: 390, h: 626 } as const;
/**
 * The TV's screen. A Board screen is drawn for 960 × 540 (D-26) and shown at half of that, so a
 * dot of it is a dot of the clip.
 */
export const TV = { x: 30, y: 330, w: TV_WIDTH / 2, h: TV_HEIGHT / 2 } as const;
/** How wide the TV's frame is around its screen. */
const RIM = 8;

const escaped = (text: string): string => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The crystal of the game's own snow (components/Snowfall.tsx). */
const ARM = 'M0 0V-44M0 -18L-10 -28M0 -18L10 -28M0 -31L-7 -38M0 -31L7 -38';
const CRYSTAL = [0, 60, 120, 180, 240, 300]
  .map((angle) => `<path d="${ARM}" transform="rotate(${angle})"/>`)
  .join('');

/** What floats down instead when there is no Christmas: blank cards in tints of the two teams. */
const blank = (tint: string) =>
  `<rect x="-44" y="-29" width="88" height="58" rx="13" fill="${tint}"/>`;
const CARDS = [blank('#b9cdf9'), blank('#f9c9b1')];

/** left px, size px, seconds to fall, where in its fall it starts. */
const FLAKES = [
  [18, 54, 13, 0.1],
  [96, 34, 10, 0.55],
  [170, 46, 12, 0.8],
  [250, 30, 9, 0.3],
  [322, 52, 14, 0.62],
  [398, 36, 11, 0.05],
  [462, 58, 13, 0.4],
  [505, 32, 9, 0.85],
  [52, 40, 11, 0.7],
  [440, 42, 12, 0.95],
] as const;

/** White squares around a QR code, without which a camera may not find it. */
const QUIET = 4;

/** A QR code as an SVG path, one unit to a square. */
export function qrOf(text: string): { size: number; path: string } {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let path = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) path += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    }
  }
  return { size: n + 2 * QUIET, path };
}

/**
 * The page. Only its texts have the direction of the language: a page that runs from right to left
 * moves sideways as soon as a flake floats over its left edge.
 */
export function stagePage(clip: Clip, scene: Scene, start: number, phoneUrl: string): string {
  const { title, closing } = clip;
  const { christmas } = clip.room.settings;
  const flakes = FLAKES.map(
    ([, size], i) =>
      `<svg class="flake" id="flake${i}" width="${size}" height="${size}" viewBox="-50 -50 100 100">${christmas ? CRYSTAL : CARDS[(i >> 1) % 2]}</svg>`,
  ).join('');
  const captions = scene.captions
    .map(
      (c, i) =>
        `<p class="caption${c.shout ? ' shout' : ''}${c.text.includes('\n') ? ' fixed' : ''}" id="caption${i}" dir="${clip.dir}">${escaped(c.text)}</p>`,
    )
    .join('');
  const logo = `<img class="logo" id="logo" src="/hintuition/logo/${clip.lang}.webp" alt="">`;
  const { size, path } = qrOf(closing.link);
  const qr = `<svg class="qr" id="line1" width="${size * 7}" viewBox="0 0 ${size} ${size}"><path d="${path}"/></svg>`;
  const night = scene.night ? '<div class="night" id="night"></div>' : '';
  // In the dark a clip cheers with one word. A greeting of several words is set smaller there.
  const cheer = closing.greeting.includes(' ') ? 'cheer wish' : 'cheer';
  const body = {
    intro: `${logo}<div class="labels" id="line0">${title.labels
      .map((label) => `<p class="label">${escaped(label)}</p>`)
      .join('')}</div>${title.lines
      .map((line, i) => `<p class="line" id="line${i + 1}">${escaped(line)}</p>`)
      .join('')}`,
    end: `${logo}<p class="${scene.night ? cheer : 'greeting'}" id="line0">${escaped(closing.greeting)}</p>${qr}<p class="address" id="line2">${escaped(closing.address)}</p>`,
    hinter: '',
    tv: '',
    guesser: '',
  }[scene.name];
  const screen = `<iframe id="game" src="${phoneUrl}"></iframe>`;
  // The TV has the phone's place on the stage, and comes and goes as the phone does.
  const set =
    scene.name === 'tv'
      ? `<div class="shade wide" id="shade"></div><div class="tv" id="phone">${screen}</div>`
      : `<div class="shade" id="shade"></div>${night}<div class="phone" id="phone">${screen}</div>`;
  /** The heights between which the scene has its text. A card fades there; a crystal is thin. */
  const text = christmas ? null : scene.name === 'intro' ? [440, 600] : [58, 142];
  const sky = night && `<canvas id="sky" width="${STAGE.w * 2}" height="${STAGE.h * 2}"></canvas>`;
  return `<!doctype html>
<html lang="${clip.lang}"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { position: relative; width: ${STAGE.w}px; height: ${STAGE.h}px; overflow: hidden;
    font-family: 'Segoe UI', sans-serif; color: #1f2937; text-align: center;
    background: linear-gradient(#c9dafb, #eef4fe 55%, #ffffff); }
  .flake { position: absolute; top: 0; left: 0; fill: none; stroke: #ffffff; stroke-width: 7;
    stroke-linecap: round; }
  .phone, .shade { position: absolute; left: ${PHONE.x - 9}px; top: ${PHONE.y - 9}px;
    width: ${PHONE.w + 18}px; height: ${PHONE.h + 18}px; border-radius: 38px; }
  /* Under the night, which is then one flat colour: a shadow on it would show as rings. */
  .shade { box-shadow: 0 18px 44px rgb(31 41 55 / 0.32); }
  .phone { padding: 9px; background: #1f2937; }
  /* The frame lies 1 px over the screen, whose rounded corners have a bright edge of their own. */
  .phone::after { content: ''; position: absolute; inset: 0; border: 10px solid #1f2937;
    border-radius: 38px; pointer-events: none; }
  iframe { display: block; width: ${PHONE.w}px; height: ${PHONE.h}px; border: 0;
    border-radius: 29px; background: #1f2937; }
  .tv, .wide { position: absolute; left: ${TV.x - RIM}px; top: ${TV.y - RIM}px;
    width: ${TV.w + 2 * RIM}px; height: ${TV.h + 2 * RIM}px; border-radius: 12px; }
  .tv { background: #1f2937; }
  .tv iframe { position: absolute; left: ${RIM}px; top: ${RIM}px; width: ${TV_WIDTH}px;
    height: ${TV_HEIGHT}px; border-radius: 0; transform: scale(${TV.w / TV_WIDTH});
    transform-origin: 0 0; }
  /* The TV's stand: a neck and a foot. */
  .tv::before, .tv::after { content: ''; position: absolute; left: 50%; background: #1f2937; }
  .tv::before { top: 100%; width: 64px; height: 20px; margin-left: -32px; }
  .tv::after { top: calc(100% + 18px); width: 200px; height: 9px; margin-left: -100px;
    border-radius: 5px; }
  .caption { position: absolute; left: 24px; right: 24px; top: 58px; height: 84px; display: flex;
    align-items: center; justify-content: center; font-size: 34px; line-height: 1.15;
    font-weight: 700; text-wrap: balance; }
  /* A caption that says where its line ends. A long line may then reach a little past the box. */
  .fixed { white-space: pre; }
  .shout, .cheer { font-size: 72px; font-weight: 800; color: #ffffff; }
  .night { position: absolute; inset: 0; opacity: 0;
    background: color-mix(in srgb, #1f2937 94%, #ffffff); }
  canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .finger { position: absolute; left: -26px; top: -26px; width: 52px; height: 52px;
    border-radius: 50%; border: 3px solid #ffffff; background: rgb(31 41 55 / 0.45); opacity: 0;
    pointer-events: none; }
  .title { position: absolute; inset: 0; padding: 0 30px 90px; display: flex; flex-direction: column;
    align-items: center; justify-content: center; }
  /* The logo's file has a white ground, so it lies on a white card. */
  .logo { width: 480px; margin-bottom: 44px; padding: 30px 32px; border-radius: 30px;
    background: #ffffff; box-shadow: 0 12px 32px rgb(37 99 235 / 0.2); }
  .labels { order: 9; margin-top: 36px; display: flex; flex-direction: column; align-items: center;
    gap: 12px; }
  .label { padding: 8px 26px 11px; border-radius: 99px; background: #ea580c; color: #ffffff;
    font-size: 30px; font-weight: 700; }
  .line { font-size: 42px; line-height: 1.3; font-weight: 700; }
  .greeting { font-size: 56px; line-height: 1.15; font-weight: 800; color: #ea580c; }
  .qr { margin-top: 26px; border-radius: 26px; background: #ffffff; fill: #1f2937;
    box-shadow: 0 12px 32px rgb(37 99 235 / 0.2); shape-rendering: crispEdges; }
  .address { margin-top: 20px; font-size: 31px; font-weight: 700; color: #2563eb; }
  /* In the dark, with the fireworks around them. */
  .cheer { order: -1; margin-bottom: 22px; line-height: 1.15; }
  /* The font's heaviest weight has no Hebrew letters: they would come from another font. */
  [dir=rtl] .cheer { font-weight: 700; }
  /* As large as keeps the Hebrew New Year's greeting in one line, as wide as the logo's card. */
  .wish { font-size: 54px; white-space: nowrap; }
  .night ~ .title .address { color: #ffffff; }
</style></head><body>
${flakes}
${body ? `${night}${sky}<div class="title" dir="${clip.dir}">${body}</div>` : `${set}${captions}<div class="finger" id="finger"></div>`}
<script>
const SCENE = ${JSON.stringify({ ...scene, steps: [], start })};
const FLAKES = ${JSON.stringify(FLAKES)};
const TEXT = ${JSON.stringify(text)};
const BURSTS = ${JSON.stringify(BURSTS)};
${drawSky.toString()}
const el = (id) => document.getElementById(id);
const clamp = (x) => Math.min(1, Math.max(0, x));
/** 0 to 1 over sec seconds from a second, slowing to its end. */
const ease = (t, from, sec) => 1 - (1 - clamp((t - from) / sec)) ** 3;
/** The same, but slow at its start too. */
const glide = (t, from, sec) => (1 - Math.cos(Math.PI * clamp((t - from) / sec))) / 2;
const show = (node, opacity, transform) => {
  node.style.opacity = opacity;
  node.style.transform = transform;
};
window.fingers = [];
window.drawStage = (t) => {
  FLAKES.forEach(([left, size, fall, at], i) => {
    const time = SCENE.start + t;
    const down = (at + time / fall) % 1;
    const x = left - size / 2 + 14 * Math.sin(time * 0.9 + i * 2);
    const y = down * 1080 - 80;
    const middle = y + size / 2;
    const away = TEXT ? Math.max(TEXT[0] - middle, middle - TEXT[1], 0) / 50 : 1;
    show(el('flake' + i), Math.min(0.95, 0.2 + away), 'translate(' + x + 'px,' + y + 'px) rotate(' + (time * 14 + i * 40) + 'deg)');
  });
  const last = SCENE.sec - t;
  const { night } = SCENE;
  if (night) show(el('night'), clamp((t - night.from) / 0.3) * clamp((night.to - t) / 0.5), 'none');
  if (SCENE.name === 'intro' || SCENE.name === 'end') {
    const out = SCENE.name === 'intro' ? ease(t, SCENE.sec - 0.3, 0.3) : 0;
    const zoom = ease(t, 0, 0.6);
    // The first frame is the picture a chat shows before the clip is played, so the label is on it.
    // The QR code comes at once: there is little time to scan it. With fireworks there is more, and
    // the cheer and the logo have the middle to themselves until it comes.
    const from = SCENE.name === 'intro' ? [-1, 0.45, 0.95] : night ? [0.25, 2.15, 2.4] : [0.2, 0, 0.55];
    const low = night ? 175 * (1 - glide(t, 1.65, 0.6)) : 0;
    show(el('logo'), SCENE.name === 'intro' ? 1 - out : zoom * (1 - out), 'translateY(' + low + 'px) scale(' + (0.82 + 0.18 * zoom) + ')');
    from.forEach((at, i) => {
      const come = ease(t, at, 0.4);
      const down = (1 - come) * 26 + (i === 0 ? low : 0);
      show(el('line' + i), come * (1 - out), 'translateY(' + down + 'px)');
    });
    if (night) drawSky(el('sky').getContext('2d'), t, BURSTS);
    return;
  }
  const come = ease(t, 0, 0.4);
  const go = clamp(1 - last / 0.3) ** 2;
  const slide = 'translateX(' + (1 - come - go) * 560 + 'px)';
  show(el('shade'), 1, slide);
  show(el('phone'), 1, slide);
  SCENE.captions.forEach((c, i) => {
    const shown = ease(t, c.from, 0.3) * (1 - ease(t, c.to - 0.15, 0.15));
    show(el('caption' + i), shown, 'translateY(' + (1 - ease(t, c.from, 0.3)) * 16 + 'px)');
  });
  const tap = window.fingers.findLast((f) => t >= f.at - 0.35);
  if (tap) {
    const near = ease(t, tap.at - 0.35, 0.3);
    const gone = ease(t, tap.at + 0.15, 0.25);
    const press = Math.abs(t - tap.at) < 0.09 ? 0.78 : 1;
    show(el('finger'), near * (1 - gone), 'translate(' + tap.x + 'px,' + (tap.y + (1 - near) * 40) + 'px) scale(' + press + ')');
  }
};
</script></body></html>`;
}
