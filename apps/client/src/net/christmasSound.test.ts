// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** What a test asks of one sound, and what was asked of it. */
interface FakeSource {
  buffer: unknown;
  onended: (() => void) | null;
  started: boolean;
  stopped: boolean;
  connect: () => void;
  start: () => void;
  stop: () => void;
}

/**
 * A browser that can sound, in a test: every sound it starts is kept in the list handed back. As
 * in a browser, a sound that is stopped tells its `onended`.
 */
function fakeBrowser(): FakeSource[] {
  const sources: FakeSource[] = [];
  class FakeContext {
    state = 'running';
    destination = {};
    resume = () => Promise.resolve();
    decodeAudioData = () => Promise.resolve({});
    createBufferSource = () => {
      const source: FakeSource = {
        buffer: null,
        onended: null,
        started: false,
        stopped: false,
        connect: () => {},
        start: () => {
          source.started = true;
        },
        stop: () => {
          source.stopped = true;
          source.onended?.();
        },
      };
      sources.push(source);
      return source;
    };
  }
  vi.stubGlobal('window', { AudioContext: FakeContext });
  vi.stubGlobal('fetch', () =>
    Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }),
  );
  return sources;
}

/** The file fetched and decoded, and the sound started. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('the Christmas sounds (D-29, D-33)', () => {
  let sources: FakeSource[];
  let sound: typeof import('./christmasSound.ts');

  beforeEach(async () => {
    vi.resetModules();
    sources = fakeBrowser();
    sound = await import('./christmasSound.ts');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('plays a sound, and none while the sound is off', async () => {
    sound.play('fireworks');
    await settle();
    expect(sources.map((source) => source.started)).toEqual([true]);

    sound.setMuted(true);
    sound.play('whistle');
    await settle();
    expect(sources).toHaveLength(1);

    sound.setMuted(false);
    sound.play('whistle');
    await settle();
    expect(sources).toHaveLength(2);
  });

  it('stops what sounds as soon as the sound is turned off', async () => {
    sound.play('fireworks');
    await settle();
    expect(sources[0]?.stopped).toBe(false);

    sound.setMuted(true);
    expect(sources[0]?.stopped).toBe(true);
  });

  it('hushes every sound still on, and leaves alone one that has ended', async () => {
    sound.play('whistle');
    sound.play('fireworks');
    await settle();
    expect(sources).toHaveLength(2);
    // The whistle is short: it ends by itself.
    sources[0]?.onended?.();

    sound.hush();
    expect(sources.map((source) => source.stopped)).toEqual([false, true]);
    // Nothing is left to stop a second time.
    sources[1]!.stopped = false;
    sound.hush();
    expect(sources[1]?.stopped).toBe(false);
  });
});
