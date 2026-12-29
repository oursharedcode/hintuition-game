// SPDX-License-Identifier: AGPL-3.0-only
//
// Reads a QR code drawn on the page back with jsQR, as a phone's camera would see it: the SVG is
// painted onto a white canvas in the browser, and its pixels are decoded here.

import type { Locator } from '@playwright/test';
import jsQR from 'jsqr';

const PIXELS = 400;

/** What the QR code in `svg` says, or null when it cannot be read. */
export async function readQr(svg: Locator): Promise<string | null> {
  const pixels = await svg.evaluate(async (el, side) => {
    const xml = new XMLSerializer().serializeToString(el);
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'white';
    context.fillRect(0, 0, side, side);
    context.drawImage(image, 0, 0, side, side);
    return Array.from(context.getImageData(0, 0, side, side).data);
  }, PIXELS);
  return jsQR(Uint8ClampedArray.from(pixels), PIXELS, PIXELS)?.data ?? null;
}
