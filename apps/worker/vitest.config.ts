// SPDX-License-Identifier: AGPL-3.0-only
//
// Every worker test runs inside workerd, with the real bindings from wrangler.jsonc (design §13).
import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      // A fixed salt and stats password for tests; .dev.vars is not read here.
      miniflare: { bindings: { IP_SALT: 'test-salt', STATS_PASSWORD: 'test-password' } },
    }),
  ],
});
