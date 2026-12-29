// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { keepScreenAwake, RETAKE_MS, type AwakeHost } from './awake.ts';

/**
 * A browser in a test: its wake lock can be absent, or never answer, as on an LG TV. The test
 * fires its events by hand.
 */
function fakeHost({ hasLock = true, answers = true } = {}) {
  const state = {
    visible: true,
    asked: 0,
    locks: [] as { released: boolean }[],
    filmPlays: 0,
    filmStops: 0,
    every: 0,
    visibility: () => {},
    tick: () => {},
  };
  const host: AwakeHost = {
    visible: () => state.visible,
    lock: async () => {
      state.asked += 1;
      if (!hasLock) throw new TypeError('no wake lock');
      if (!answers) await new Promise(() => {});
      const lock = {
        released: false,
        release: async () => {
          lock.released = true;
        },
      };
      state.locks.push(lock);
      return lock;
    },
    film: () => ({ play: () => (state.filmPlays += 1), stop: () => (state.filmStops += 1) }),
    onVisibility: (again) => {
      state.visibility = again;
      return () => (state.visibility = () => {});
    },
    every: (ms, again) => {
      state.every = ms;
      state.tick = again;
      return () => (state.tick = () => {});
    },
  };
  return { host, state };
}

/** Lets the promises of one request settle. */
const settle = () => new Promise((done) => setTimeout(done, 0));

describe('keepScreenAwake', () => {
  it('takes the wake lock at once, and again once the browser has let go of it', async () => {
    const { host, state } = fakeHost();
    keepScreenAwake(host);
    await settle();
    expect(state.asked).toBe(1);
    expect(state.every).toBe(RETAKE_MS);

    // Still held: the half-minute check asks for nothing.
    state.tick();
    await settle();
    expect(state.asked).toBe(1);

    state.locks[0]!.released = true;
    state.tick();
    await settle();
    expect(state.asked).toBe(2);
  });

  it('asks nothing while the page is hidden, and asks when it shows again', async () => {
    const { host, state } = fakeHost();
    state.visible = false;
    keepScreenAwake(host);
    state.tick();
    await settle();
    expect(state.asked).toBe(0);
    expect(state.filmPlays).toBe(0);

    state.visible = true;
    state.visibility();
    await settle();
    expect(state.asked).toBe(1);
    expect(state.filmPlays).toBe(1);
  });

  it.each([
    ['is given', {}],
    ['is missing', { hasLock: false }],
    ['is never answered', { answers: false }],
  ])('plays the silent film when the wake lock %s, and keeps it going', async (_, browser) => {
    const { host, state } = fakeHost(browser);
    const stop = keepScreenAwake(host);
    await settle();
    expect(state.filmPlays).toBe(1);

    // Each check starts the film again, in case the browser stopped it.
    state.tick();
    await settle();
    expect(state.filmPlays).toBe(2);
    expect(state.filmStops).toBe(0);

    stop();
    expect(state.filmStops).toBe(1);
  });

  it('lets go of the lock when it is stopped, also of one that comes too late', async () => {
    const { host, state } = fakeHost();
    const stop = keepScreenAwake(host);
    await settle();
    stop();
    expect(state.locks[0]!.released).toBe(true);
    state.tick();
    await settle();
    expect(state.asked).toBe(1);

    const late = fakeHost();
    keepScreenAwake(late.host)();
    await settle();
    expect(late.state.locks[0]!.released).toBe(true);
  });
});
