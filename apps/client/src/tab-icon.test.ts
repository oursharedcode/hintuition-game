// SPDX-License-Identifier: AGPL-3.0-only
//
// The browser tab icon (T-9.3): each page links to files that are there, and the drawing keeps
// to D-2's colours, which `check:colors` does not read in an SVG file.

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const file = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path: string) => readFileSync(file(path), 'utf8');

describe('the tab icon', () => {
  it.each(['index.html', 'stats/index.html'])('%s links to both files', (page) => {
    const links = [...read(page).matchAll(/<link rel="icon" href="%BASE_URL%([^"]+)"/g)];
    expect(links.map((link) => link[1])).toEqual(['icon.png', 'icon.svg']);
    for (const [, name] of links) expect(existsSync(file(`public/${name}`))).toBe(true);
  });

  it('is drawn in orange, ink and white alone', () => {
    const colors = read('public/icon.svg').match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(new Set(colors.map((color) => color.toLowerCase()))).toEqual(
      new Set(['#ea580c', '#1f2937', '#ffffff']), // color-check: ignore
    );
  });
});
