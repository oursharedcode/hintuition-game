// SPDX-License-Identifier: AGPL-3.0-only
//
// Draws the Bitcoin Lightning QR code for the Support Author sheet (T-4.2, HN-SUP-2). Run it
// with `npm run make:support-qr` after `lightningUrl` changes in support.config.ts; it writes
// apps/client/src/support-qr.generated.ts, which the sheet draws as one inline SVG path, so
// the game ships no QR drawing code for it. A unit test (support-qr.test.ts) reads the saved
// path back with a second, independent decoder and fails if it is stale.
//
// Ported from the site's lightning.mjs (oursharedcode.github.io), which does the same with the
// same two libraries: qrcode-generator draws, jsQR reads it back. The code holds the LNURL, in
// upper case, because a QR code's alphanumeric mode stores only upper case and packs it
// tighter, so the code is smaller and easier to scan. LIGHTNING: means the same as lightning:.

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const qrcode = require('qrcode-generator');
const jsQR = require('jsqr');

const CONFIG = fileURLToPath(new URL('../apps/client/src/support.config.ts', import.meta.url));
const OUT = fileURLToPath(new URL('../apps/client/src/support-qr.generated.ts', import.meta.url));
const QUIET = 4; // modules of white margin on every side; scanners need it

const match = /lightningUrl:\s*'(lightning:[^']+)'/s.exec(readFileSync(CONFIG, 'utf8'));
if (!match) throw new Error('support.config.ts has no lightningUrl');
const PAYLOAD = match[1].toUpperCase();

const qr = qrcode(0, 'M'); // version 0 = the smallest that fits; M = 15 % recovery
qr.addData(PAYLOAD, 'Alphanumeric');
qr.make();
const N = qr.getModuleCount();

// Check 1: draw the code as pixels (6 per module) and read it back with jsQR.
{
  const S = 6;
  const W = (N + 2 * QUIET) * S;
  const px = new Uint8ClampedArray(W * W * 4).fill(255);
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      if (!qr.isDark(r, c)) continue;
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const i = (((r + QUIET) * S + y) * W + (c + QUIET) * S + x) * 4;
          px[i] = px[i + 1] = px[i + 2] = 0;
        }
    }
  const read = jsQR(px, W, W);
  if (!read || read.data !== PAYLOAD)
    throw new Error(`jsQR read ${JSON.stringify(read && read.data)}, expected ${PAYLOAD}`);
}

// One path, one horizontal run of dark modules per subpath, in module units.
let d = '';
for (let r = 0; r < N; r++) {
  let c = 0;
  while (c < N) {
    if (!qr.isDark(r, c)) {
      c++;
      continue;
    }
    let e = c;
    while (e < N && qr.isDark(r, e)) e++;
    d += `M${c + QUIET} ${r + QUIET}h${e - c}v1h-${e - c}z`;
    c = e;
  }
}

writeFileSync(
  OUT,
  `// SPDX-License-Identifier: AGPL-3.0-only
//
// Made by scripts/make-support-qr.mjs from \`lightningUrl\` in support.config.ts: do not edit.
// The QR code of the Lightning rail (T-4.2): one SVG path in module units, with its quiet zone.

export const LIGHTNING_QR = {
  size: ${N + 2 * QUIET},
  path: '${d}',
} as const;
`,
);
console.log(`Wrote ${OUT}: ${N}×${N} modules, ${d.length} bytes of path.`);
