// SPDX-License-Identifier: AGPL-3.0-only
//
// Draws the picture that chats show under a link to the game (D-43): the English logo, a hint,
// and a few cards from the game's own words. Run `npm run make:preview` after the logo or the
// colours change, look at the picture, and commit it. It writes apps/client/public/preview.png,
// which the tags in apps/client/index.html name.
//
// Chats keep a picture by its address, so a picture that must replace one already shared needs a
// new name, here and in the tags.
//
// Everything a chat may need to show at the size of a stamp is in the middle 630 px: some chats
// cut the picture to a square. No card carries its team's mark.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const at = (path) => fileURLToPath(new URL(`../apps/client/${path}`, import.meta.url));
const OUT = at('public/preview.png');
const SIZE = { width: 1200, height: 630 };

/** The colours and the fonts come from the one file that may name them (HN-UI-2). */
const tokens = readFileSync(at('src/styles/tokens.css'), 'utf8')
  .replace('@theme', ':root')
  .replace('--color-*: initial;', '');
const logo = readFileSync(at('public/logo/en.webp')).toString('base64');

/**
 * Blue's hint and what it has found so far; Orange has found one. These words were checked
 * first, and a new one has to be too (D-43).
 */
const HINT = 'ocean · 2';
const CARDS = [
  ['camel'],
  ['dolphin', 'blue'],
  ['piano'],
  ['castle'],
  ['kettle'],
  ['ladder'],
  ['forest'],
  ['chess'],
  ['sailor', 'blue'],
  ['rocket', 'orange'],
];

const page = `<!doctype html>
<meta charset="utf-8">
<style>
  ${tokens}
  * { box-sizing: border-box; margin: 0; }
  body {
    width: ${SIZE.width}px; height: ${SIZE.height}px; position: relative; overflow: hidden;
    background: var(--color-paper); color: var(--color-ink); font-family: var(--font-sans);
  }
  .logo { position: absolute; left: 300px; top: 28px; width: 600px; }
  .half { position: absolute; top: 286px; bottom: 0; width: 50%; }
  .half.blue { left: 0; background: color-mix(in srgb, var(--color-blue) 35%, var(--color-paper)); }
  .half.orange { right: 0; background: color-mix(in srgb, var(--color-orange) 35%, var(--color-paper)); }
  .hint {
    position: absolute; left: 50%; top: 236px; height: 100px; translate: -50% 0; padding: 0 44px;
    display: flex; align-items: center; white-space: nowrap; font-size: 60px; font-weight: 700;
    background: var(--color-paper); border: 6px solid var(--color-blue); border-radius: 24px;
  }
  .cards {
    position: absolute; left: 82px; top: 366px; display: grid; gap: 14px;
    grid-template-columns: repeat(5, 196px); grid-auto-rows: 104px;
  }
  .card {
    display: flex; align-items: center; justify-content: center; border-radius: 14px;
    font-size: 46px; font-weight: 600; border: 2px solid var(--color-ink);
    background: var(--color-paper);
  }
  .card.blue, .card.orange { border-width: 4px; border-color: var(--team); }
  .card.blue, .card.orange { background: color-mix(in srgb, var(--team) 60%, var(--color-paper)); }
  .card.blue { --team: var(--color-blue); }
  .card.orange { --team: var(--color-orange); }
</style>
<div class="half blue"></div>
<div class="half orange"></div>
<img class="logo" src="data:image/webp;base64,${logo}" alt="">
<div class="hint">${HINT}</div>
<div class="cards">
  ${CARDS.map(([word, team = '']) => `<div class="card ${team}">${word}</div>`).join('\n  ')}
</div>`;

const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: SIZE });
  await tab.setContent(page);
  await tab.locator('.logo').evaluate((img) => img.decode());
  const shot = await tab.screenshot();
  const { size } = await sharp(shot).png({ palette: true, effort: 10 }).toFile(OUT);
  console.log(`Wrote ${OUT}: ${SIZE.width} × ${SIZE.height}, ${Math.round(size / 1000)} kB.`);
} finally {
  await browser.close();
}
