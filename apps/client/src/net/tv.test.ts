// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { tvScale } from './tv.ts';

describe('tvScale', () => {
  it('is 1 on the 960×540 the Board screen is drawn for, and grows with the screen', () => {
    expect(tvScale(960, 540)).toBe(1);
    expect(tvScale(1920, 1080)).toBe(2);
    expect(tvScale(1280, 720)).toBeCloseTo(4 / 3);
  });

  it('follows the tighter side, and stops shrinking at three quarters', () => {
    expect(tvScale(1920, 540)).toBe(1);
    expect(tvScale(1024, 768)).toBeCloseTo(1024 / 960);
    expect(tvScale(864, 486)).toBeCloseTo(0.9);
    expect(tvScale(360, 640)).toBe(0.75);
  });
});
