// SPDX-License-Identifier: AGPL-3.0-only
//
// `npm run screenshots`: the How to play pictures (e2e/howto.shots.ts), made against the same
// servers as the end-to-end tests. `npm run e2e` never runs it: its file is not a `.spec.ts`.
// No trace: recording one for five pages at once takes longer than the game does.

import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

export default defineConfig({
  ...base,
  testMatch: /\.shots\.ts$/,
  use: { ...base.use, trace: 'off' },
});
