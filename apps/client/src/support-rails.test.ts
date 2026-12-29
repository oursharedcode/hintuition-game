// SPDX-License-Identifier: AGPL-3.0-only
//
// The drift check (T-4.3, HN-SUP-4), run on stand-in site folders made from our own config: it
// passes while the site shows the same rails, and fails, naming the rail, once one changes. It
// never reads the real site repo; `npm run check:support` does, and CI runs it on every push.

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { env, execPath } from 'node:process';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { SUPPORT } from './support.config.ts';

const SCRIPT = fileURLToPath(new URL('../../../scripts/check-support-rails.mjs', import.meta.url));
const TEMP = mkdtempSync(join(tmpdir(), 'hintuition-rails-'));
const SLOW = 20_000; // each case starts a Node process; give it room on a busy machine

afterAll(() => rmSync(TEMP, { recursive: true, force: true }));

interface SiteRails {
  payId: string;
  sponsorsUrl: string;
  lightningAddress: string;
  kofiUrl: string;
}

const SAME: SiteRails = {
  payId: SUPPORT.payId,
  sponsorsUrl: SUPPORT.sponsorsUrl,
  lightningAddress: SUPPORT.lightningAddress,
  kofiUrl: SUPPORT.kofiUrl,
};

let made = 0;

/** A folder shaped like the site repo: three rails in content.mjs, the Sponsors link in index.html. */
function site(rails: SiteRails): string {
  const dir = join(TEMP, `site-${++made}`);
  mkdirSync(dir);
  writeFileSync(
    join(dir, 'content.mjs'),
    `export const KOFI_URL = '${rails.kofiUrl}';\n` +
      `export const LIGHTNING_ADDRESS = '${rails.lightningAddress}';\n` +
      `export const PAYID = '${rails.payId}';\n`,
  );
  writeFileSync(
    join(dir, 'index.html'),
    `<a class="gc-btn gc-link" href="${rails.sponsorsUrl}" target="_blank">Open GitHub Sponsors</a>\n`,
  );
  return dir;
}

function check(dir: string) {
  return spawnSync(execPath, [SCRIPT], { encoding: 'utf8', env: { ...env, SITE_REPO: dir } });
}

describe('the support-rails drift check', () => {
  it(
    'passes while the site shows the same four rails, and the address makes our wallet link',
    () => {
      const run = check(site(SAME));
      expect(run.stderr).toBe('');
      expect(run.stdout).toContain('match the site');
      expect(run.status).toBe(0);
    },
    SLOW,
  );

  it.each<[string, Partial<SiteRails>]>([
    ['PayID', { payId: 'someone@example.com' }],
    ['GitHub Sponsors', { sponsorsUrl: 'https://github.com/sponsors/someone' }],
    ['Lightning address', { lightningAddress: 'someone@walletofsatoshi.com' }],
    ['Ko-fi', { kofiUrl: 'https://ko-fi.com/someone' }],
  ])(
    'fails and names %s when the site changes it',
    (rail, change) => {
      const run = check(site({ ...SAME, ...change }));
      expect(run.status).toBe(1);
      expect(run.stderr).toContain(`  ${rail}: ours is`);
    },
    SLOW,
  );

  it(
    'reports the wallet link too when the address changes, since the site makes a new one',
    () => {
      const run = check(site({ ...SAME, lightningAddress: 'someone@walletofsatoshi.com' }));
      expect(run.stderr).toContain('  Lightning wallet link: ours is');
    },
    SLOW,
  );

  it(
    'fails when the site renames or drops a rail',
    () => {
      const dir = site(SAME);
      writeFileSync(join(dir, 'content.mjs'), `export const KOFI_URL = '${SAME.kofiUrl}';\n`);
      const run = check(dir);
      expect(run.status).toBe(1);
      expect(run.stderr).toContain('  PayID: not found in the site');
    },
    SLOW,
  );

  it(
    'fails when there is no site repo where it looks',
    () => {
      const run = check(join(TEMP, 'nowhere'));
      expect(run.status).toBe(1);
      expect(run.stderr).toContain('SITE_REPO');
    },
    SLOW,
  );
});
