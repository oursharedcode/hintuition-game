// SPDX-License-Identifier: AGPL-3.0-only
//
// How well a bot plays at each level (HN-BOT-4): the one table of BOTS §3 and §4. Similarities
// run from 0 (strangers) to 1 (the same word); two words that go together have about 0.4 to 0.6.
//
// Tuned with the simulator on the English data (T-6.4) to pass the quality gate (HN-BOT-9). Of the
// numbers that pass, these give the clearest hints, not the biggest: a partner who misjudges the
// cards a little still finds the most of what they mean (owner). After a change here, run
// `npm run bot:sim` again.

import type { Level } from '../rules/types.ts';

export interface HinterLevel {
  /** kMax: the most cards one hint may mean. At least 1. */
  kMax: number;
  /** τ: a card is meant only when the hint is at least this close to it. */
  tau: number;
  /** mT: how much closer than the trap a meant card must be. */
  mTrap: number;
  /** mP: the same, for the other team's cards. */
  mOpponent: number;
  /** mN: the same, for the neutral cards. */
  mNeutral: number;
  /** λ: what a safe distance from those cards is worth, when one more card is worth 1. */
  lambda: number;
  /** μ: what a common word is worth, on the same scale. */
  mu: number;
}

export interface GuesserLevel {
  /** τg: after its first card, the bot opens no card less close to the hint than this. */
  tau: number;
  /** δ: nor a card this much less close than the card before it. */
  delta: number;
  /** σ: how far the bot misjudges a card's closeness, for Easy. 0 for a bot that does not. */
  noise: number;
  /** How close a card must be to an earlier hint for Hard's extra card. null for no extra card. */
  extra: number | null;
}

export const LEVELS: Record<Level, { hinter: HinterLevel; guesser: GuesserLevel }> = {
  easy: {
    hinter: {
      kMax: 2,
      tau: 0.45,
      mTrap: 0.2,
      mOpponent: 0.2,
      mNeutral: 0.1,
      lambda: 2,
      mu: 0.5,
    },
    guesser: {
      tau: 0.4,
      delta: 0.15,
      noise: 0.08,
      extra: null,
    },
  },
  normal: {
    hinter: {
      kMax: 3,
      tau: 0.36,
      mTrap: 0.2,
      mOpponent: 0.1,
      mNeutral: 0.05,
      lambda: 2,
      mu: 0.3,
    },
    guesser: {
      tau: 0.33,
      delta: 0.25,
      noise: 0,
      extra: null,
    },
  },
  hard: {
    hinter: {
      kMax: 4,
      tau: 0.28,
      mTrap: 0.16,
      mOpponent: 0.05,
      mNeutral: 0.05,
      lambda: 2,
      mu: 0.2,
    },
    guesser: {
      tau: 0.28,
      delta: 0.35,
      noise: 0,
      extra: 0.45,
    },
  },
};
