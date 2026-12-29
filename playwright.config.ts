// SPDX-License-Identifier: AGPL-3.0-only
//
// End-to-end tests (HN-NFR-4, design §Testing): headless Chromium against the built client,
// served by Vite's preview (5233), and `wrangler dev` (5231). Run with `npm run e2e`; it builds
// the client, starts both servers and stops them after, so `npm run dev` must not be running.
// Not against Vite's dev server: it served some pages in steps of 10 seconds, and the tests timed
// out. Local only for now (owner decision, Step 22).

import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { DEV_PORTS } from './packages/shared/src/index.ts';

/**
 * The worker keeps its rooms and its room-creation limit here. It starts empty on every run,
 * so repeated runs never meet the limit of ten rooms an hour (HN-NET-4). The test workers
 * load this file too, and must not delete it under the running server.
 */
const STATE = '.wrangler/e2e-state';
if (!process.env.HINTUITION_E2E) {
  process.env.HINTUITION_E2E = '1';
  rmSync(resolve(import.meta.dirname, 'apps/worker', STATE), { recursive: true, force: true });
}

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-output',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  timeout: 120_000,
  // The laptop these run on now and then holds all traffic between its own programs for 10 s, as
  // Chromium's network log shows, and has done so twice in a row. A wait must outlast that.
  expect: { timeout: 30_000 },
  use: {
    ...devices['Desktop Chrome'],
    // A click that cannot land fails here, not at the end of the test's own time.
    actionTimeout: 30_000,
    baseURL: `http://127.0.0.1:${DEV_PORTS.preview}/hintuition/`,
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: `npm run dev -w worker -- --persist-to ${STATE}`,
      url: `http://127.0.0.1:${DEV_PORTS.worker}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run build -w client && npm run preview -w client',
      env: { VITE_API_URL: `http://127.0.0.1:${DEV_PORTS.worker}` },
      url: `http://127.0.0.1:${DEV_PORTS.preview}/hintuition/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
