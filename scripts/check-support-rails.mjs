// SPDX-License-Identifier: AGPL-3.0-only
//
// The drift check for the Support Author sheet (T-4.3, HN-SUP-4): the four ways to give that the
// oursharedcode.com sheet also shows must match it exactly. `npm run check:support` reads the site
// repo in the folder next to this one, or in the folder SITE_REPO names (CI checks the public repo
// out read-only into site/), and exits 1 on any difference, or when there is no site repo there.
//
// The site keeps PayID, the Lightning address and Ko-fi in content.mjs, and the GitHub Sponsors
// link in index.html. The wallet link is made from the site's address the way its lightning.mjs
// makes it, with the same bech32 code (BIP-173). Both repos are read as text: no code from the
// site runs here. PayPal is the game's alone (D-23), so it is not checked.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONFIG = join(ROOT, 'apps', 'client', 'src', 'support.config.ts');
const SITE = resolve(process.env.SITE_REPO || join(ROOT, '..', 'oursharedcode.github.io'));

// ------------------------------------------------------ bech32 (BIP-173) --

const CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

function polymod(values) {
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= GEN[i];
  }
  return chk >>> 0;
}

function bech32(hrp, bytes) {
  const words = [];
  let acc = 0;
  let bits = 0;
  for (const b of bytes) {
    acc = ((acc << 8) | b) & 0xffffff;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      words.push((acc >> bits) & 31);
    }
  }
  if (bits > 0) words.push((acc << (5 - bits)) & 31);
  const codes = [...hrp].map((c) => c.charCodeAt(0));
  const expanded = [...codes.map((c) => c >> 5), 0, ...codes.map((c) => c & 31)];
  const mod = polymod([...expanded, ...words, 0, 0, 0, 0, 0, 0]) ^ 1;
  const checksum = [0, 1, 2, 3, 4, 5].map((p) => (mod >>> (5 * (5 - p))) & 31);
  return `${hrp}1${[...words, ...checksum].map((d) => CHARSET[d]).join('')}`;
}

/** LUD-16: user@host is served at https://host/.well-known/lnurlp/user; null if not an address. */
function walletLink(address) {
  const m = /^([a-z0-9._-]+)@([a-z0-9.-]+\.[a-z]{2,})$/.exec(address ?? '');
  if (!m) return null;
  const endpoint = new TextEncoder().encode(`https://${m[2]}/.well-known/lnurlp/${m[1]}`);
  return `lightning:${bech32('lnurl', endpoint).toUpperCase()}`;
}

// ---------------------------------------------------------------- check --

/** The quoted string that follows `before` in `text`, or null. */
const quoted = (text, before) =>
  new RegExp(`${before}\\s*(['"\`])(.*?)\\1`).exec(text)?.[2] ?? null;

function differences() {
  if (!existsSync(join(SITE, 'content.mjs'))) {
    return [
      `No site repo at ${SITE} (it has no content.mjs). Clone oursharedcode.github.io next to ` +
        'this repo, or set SITE_REPO to its folder.',
    ];
  }
  const config = readFileSync(CONFIG, 'utf8');
  const content = readFileSync(join(SITE, 'content.mjs'), 'utf8');
  const page = join(SITE, 'index.html');
  const html = existsSync(page) ? readFileSync(page, 'utf8') : '';
  const ours = (key) => quoted(config, `\\b${key}:`);
  const site = (name) => quoted(content, `export const ${name}\\s*=`);

  // Every Sponsors link on the page; two different ones are drift too.
  const sponsors = [
    ...new Set(
      [...html.matchAll(/href="(https:\/\/github\.com\/sponsors\/[^"]*)"/g)].map((m) => m[1]),
    ),
  ].join(' and ');

  const rails = [
    ['PayID', 'payId', site('PAYID'), 'PAYID in content.mjs'],
    ['GitHub Sponsors', 'sponsorsUrl', sponsors || null, 'the Sponsors link in index.html'],
    [
      'Lightning address',
      'lightningAddress',
      site('LIGHTNING_ADDRESS'),
      'LIGHTNING_ADDRESS in content.mjs',
    ],
    [
      'Lightning wallet link',
      'lightningUrl',
      walletLink(site('LIGHTNING_ADDRESS')),
      'made from the address',
    ],
    ['Ko-fi', 'kofiUrl', site('KOFI_URL'), 'KOFI_URL in content.mjs'],
  ];
  const found = [];
  for (const [rail, key, theirs, where] of rails) {
    const mine = ours(key);
    if (mine === null) found.push(`${rail}: support.config.ts has no ${key}`);
    else if (theirs === null) found.push(`${rail}: not found in the site (${where})`);
    else if (mine !== theirs)
      found.push(
        `${rail}: ours is ${JSON.stringify(mine)}, the site's is ${JSON.stringify(theirs)} (${where})`,
      );
  }
  return found;
}

const found = differences();
if (found.length > 0) {
  console.error(`The Support Author rails differ from the site at ${SITE} (HN-SUP-4):`);
  for (const line of found) console.error(`  ${line}`);
  console.error(
    'Make apps/client/src/support.config.ts match the site; if the wallet link changes, run ' +
      '`npm run make:support-qr` too.',
  );
  process.exitCode = 1;
} else {
  console.log(`The four Support Author rails and the wallet link match the site at ${SITE}.`);
}
