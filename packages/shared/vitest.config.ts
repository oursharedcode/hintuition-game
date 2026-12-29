// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/rules/**/*.ts', 'src/bot/**/*.ts'],
      exclude: [
        'src/*/*.test.ts',
        'src/*/index.ts',
        'src/rules/types.ts',
        // Made-up word data for the tests.
        'src/bot/fixture.ts',
      ],
      thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 },
    },
  },
});
