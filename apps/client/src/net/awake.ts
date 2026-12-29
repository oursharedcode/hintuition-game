// SPDX-License-Identifier: AGPL-3.0-only
//
// Keeps the physical screen of a TV on while people think or type a code (D-26). A TV starts its
// screensaver, or goes black, when nothing is pressed for a few minutes. The page does two things
// at once: it asks for the browser's Screen Wake Lock, and it plays a silent film, unseen, which
// a TV treats as a film being watched. Neither waits for the other, because a TV's browser may
// have no lock, never answer, or grant one that does nothing. The browser may let go of either
// (a hidden page, a low battery), so the page asks again when it shows again, and every half
// minute. A TV may still switch off by its own rules: no page can stop that.

interface Lock {
  readonly released: boolean;
  release: () => Promise<void>;
}

export interface Film {
  /** Starts it, or starts it again if the browser stopped it. */
  play: () => void;
  stop: () => void;
}

/** What this needs of the browser; a test gives its own. */
export interface AwakeHost {
  visible: () => boolean;
  /** Rejects or throws when the browser has no wake lock or refuses one; may never settle. */
  lock: () => Promise<Lock>;
  film: () => Film;
  onVisibility: (again: () => void) => () => void;
  every: (ms: number, again: () => void) => () => void;
}

export const RETAKE_MS = 30_000;

/** Holds the screen on until the returned function is called. */
export function keepScreenAwake(host: AwakeHost = browserHost()): () => void {
  const film = host.film();
  let lock: Lock | null = null;
  let asking = false;
  let stopped = false;

  async function takeLock() {
    if (asking || (lock && !lock.released)) return;
    asking = true;
    try {
      const taken = await host.lock();
      if (stopped) void taken.release().catch(() => undefined);
      else lock = taken;
    } catch {
      lock = null;
    } finally {
      asking = false;
    }
  }

  function hold() {
    if (stopped || !host.visible()) return;
    film.play();
    void takeLock();
  }

  hold();
  const offVisibility = host.onVisibility(hold);
  const offTimer = host.every(RETAKE_MS, hold);
  return () => {
    stopped = true;
    offVisibility();
    offTimer();
    void lock?.release().catch(() => undefined);
    film.stop();
  };
}

function browserHost(): AwakeHost {
  return {
    visible: () => document.visibilityState === 'visible',
    lock: () => navigator.wakeLock.request('screen'),
    film: silentFilm,
    onVisibility(again) {
      document.addEventListener('visibilitychange', again);
      return () => document.removeEventListener('visibilitychange', again);
    },
    every(ms, again) {
      const timer = setInterval(again, ms);
      return () => clearInterval(timer);
    },
  };
}

/**
 * One minute of plain white, on a loop. It must be a real film file: on an LG TV a stream drawn
 * from a canvas let the screen go black after two minutes, and this file kept it on (2026-12-21).
 * It covers the whole page, see-through, behind everything, and takes no taps.
 */
function silentFilm(): Film {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.tabIndex = -1;
  video.setAttribute('aria-hidden', 'true');
  video.dataset.testid = 'awake-film';
  video.className = 'pointer-events-none fixed inset-0 -z-10 size-full object-fill opacity-0';
  video.src = `${import.meta.env.BASE_URL}awake.mp4`;
  document.body.append(video);

  return {
    play: () => void video.play().catch(() => undefined),
    stop() {
      video.pause();
      // Without this a browser may go on loading a film that is no longer on the page.
      video.removeAttribute('src');
      video.load();
      video.remove();
    },
  };
}
