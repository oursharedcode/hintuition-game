// SPDX-License-Identifier: AGPL-3.0-only
//
// The Board screen's scale (D-26). It is drawn for a TV of 960×540 and grows or shrinks with the
// screen it is on, down to three quarters; `.tv` in styles/index.css is the same rule in CSS.

export const TV_WIDTH = 960;
export const TV_HEIGHT = 540;
const SMALLEST = 0.75;

/** How many times larger than drawn the Board screen is on a screen of this size. */
export const tvScale = (width: number, height: number): number =>
  Math.max(Math.min(height / TV_HEIGHT, width / TV_WIDTH), SMALLEST);
