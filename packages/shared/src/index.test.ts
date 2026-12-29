// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { BOARD_LAYOUTS } from './index';

describe('BOARD_LAYOUTS', () => {
  it.each(Object.entries(BOARD_LAYOUTS))('%s card counts fill the grid', (_size, l) => {
    expect(l.starting + l.other + l.neutral + l.trap).toBe(l.cols * l.rows);
    expect(l.starting).toBe(l.other + 1);
    expect(l.trap).toBe(1);
  });
});
