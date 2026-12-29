// SPDX-License-Identifier: AGPL-3.0-only
//
// Fails when a colour value appears in the client outside the token file (HN-UI-2, D-2).
// Only apps/client/src/styles/tokens.css may name colours; everything else uses the
// Tailwind classes and CSS variables made from it. A line can opt out with the comment
// `color-check: ignore` (for a false match such as an anchor named like a hex value).

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CLIENT = join(ROOT, 'apps', 'client');
const TOKENS = join(CLIENT, 'src', 'styles', 'tokens.css');
const ALLOWED_IN_TOKENS = ['#2563eb', '#ea580c', '#1f2937', '#ffffff'];
const HEART = '#d6336c'; // D-24: the Support heart alone, only as `--color-heart`
// D-33: the fireworks of a Christmas 2026 win alone, only as `--color-spark-N`. No class is made
// from them: `.xmas-sky` in index.css hands them to the canvas of components/Fireworks.tsx.
const SPARKS = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4dd2ff', '#b98cff', '#ff6ec7'];
const SPARK_CLASS =
  /\b(?:bg|text|border|outline|ring|fill|stroke|from|via|to|decoration|accent|caret|shadow)-spark-\d\b/;

const COLOR =
  /(?<![\w&/-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(|\b(?:red|green|yellow|purple|pink|teal|cyan|gray|grey|slate|amber|lime|emerald|sky|indigo|violet|fuchsia|rose|zinc|neutral|stone)-\d{2,3}\b/i;
const TEXT = /\.(ts|tsx|js|mjs|css|html|json)$/i;
const SKIP_DIRS = new Set(['node_modules', 'dist', '.vite']);
const hits = [];

function scan(file) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('color-check: ignore')) return;
      const m = line.match(COLOR) ?? line.match(SPARK_CLASS);
      if (m) hits.push(`${relative(ROOT, file)}:${i + 1}: "${m[0]}"`);
    });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full);
    } else if (TEXT.test(name) && full !== TOKENS && name !== 'package.json') {
      scan(full);
    }
  }
}

if (existsSync(CLIENT)) walk(CLIENT);

// The token file itself may hold only the three colours and the white page, plus the Support
// heart's red on its own `--color-heart` line (D-24) and the fireworks' six on their
// `--color-spark-N` lines (D-33).
if (existsSync(TOKENS)) {
  readFileSync(TOKENS, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      for (const hex of line.match(/#[0-9a-f]{3,8}\b/gi) ?? []) {
        const ok =
          ALLOWED_IN_TOKENS.includes(hex.toLowerCase()) ||
          (hex.toLowerCase() === HEART && /^\s*--color-heart:/.test(line)) ||
          (SPARKS.includes(hex.toLowerCase()) && /^\s*--color-spark-\d:/.test(line));
        if (!ok) {
          hits.push(
            `apps/client/src/styles/tokens.css:${i + 1}: "${hex}" is not one of the D-2 colours`,
          );
        }
      }
    });
}

if (hits.length) {
  console.error('Colours outside the D-2 palette or outside tokens.css:');
  for (const h of hits) console.error('  ' + h);
  process.exit(1);
}
console.log('check-colors: clean');
