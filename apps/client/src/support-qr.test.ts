// SPDX-License-Identifier: AGPL-3.0-only
//
// The saved Lightning QR code (T-4.2) must scan to exactly the wallet link in the config. It is
// drawn into pixels from the saved path and read by jsQR, a decoder separate from the one that
// drew it, so a stale file (the link changed, `npm run make:support-qr` not run) fails here.

import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import { LIGHTNING_QR } from './support-qr.generated.ts';
import { SUPPORT } from './support.config.ts';

function draw(scale: number) {
  const { size, path } = LIGHTNING_QR;
  const width = size * scale;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
  for (const [, x, y, w] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
    for (let dy = 0; dy < scale; dy++)
      for (let dx = 0; dx < scale * Number(w); dx++) {
        const i = ((Number(y) * scale + dy) * width + Number(x) * scale + dx) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
  }
  return { pixels, width };
}

describe('the Lightning QR code', () => {
  it('scans to the wallet link in the config (LNURL in upper case, as the alphanumeric mode needs)', () => {
    const { pixels, width } = draw(6);
    expect(jsQR(pixels, width, width)?.data).toBe(SUPPORT.lightningUrl.toUpperCase());
  });

  it('is one path of whole-module runs inside its quiet zone', () => {
    const { size, path } = LIGHTNING_QR;
    expect(path).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
    for (const [, x, y, w] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
      expect(Number(x)).toBeGreaterThanOrEqual(4);
      expect(Number(y)).toBeGreaterThanOrEqual(4);
      expect(Number(x) + Number(w)).toBeLessThanOrEqual(size - 4);
      expect(Number(y)).toBeLessThan(size - 4);
    }
  });
});
