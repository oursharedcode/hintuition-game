// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hinter's nudge (D-52, HN-SND-3), the file Nudge.tsx fetches only on a screen whose
// interface is Russian (HN-NFR-1). When the game has waited 30 s for one hint, a picture slides
// in, stops in the middle of the screen, says its line and slides out by the other side: about
// 6 s in all, by the length of the line (`nudge-pass` in styles/index.css). One picture comes
// from the right and goes out to the left, as Santa walks (ChristmasDressing.tsx); the other one
// comes the other way. net/nudge.ts says which picture it is, and net/christmasSound.ts plays its
// line, unless the sound button of the screen is off. The first picture's line has three voices:
// this screen counts how often it has shown each picture, and the voices follow one another.
//
// It comes once for each hint, and a pass that has begun goes on to its end when the hint
// arrives. The picture and its line are fetched 10 s before they are due, so a turn that takes
// less loads nothing. On a phone the picture stands on the player's controls, over the board,
// which takes no taps while a hint is awaited: the Hinter's own form stays in sight. On a Board
// screen it passes along the foot of the screen. It takes no taps. Under prefers-reduced-motion it
// stands in the middle, still, and says its line (HN-UI-8).
//
// The two pictures keep their own colours, an exception to D-2 for these two alone (D-52).

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { GameView } from '@hintuition/shared';
import { hush, listenForTaps, play, preloadSounds } from '../net/christmasSound.ts';
import {
  NUDGE_AFTER_MS,
  NUDGE_LOAD_MS,
  NUDGES,
  nudgeOf,
  voiceOf,
  waitOf,
  type Nudge,
  type Voice,
} from '../net/nudge.ts';

/** As in styles/index.css: the picture takes 1.4 s to come in, and as long to go out. */
const ARRIVE_MS = 1400;
const LEAVE_MS = 1400;
/** It stays for its line and a breath more. */
const BREATH_MS = 300;

/** When the picture starts to go, in ms from the start of its pass. */
function leavesAt(voice: Voice): number {
  return ARRIVE_MS + voice.lasts + BREATH_MS;
}

/**
 * How often this screen has shown each picture, for as long as the page stays open: a game after
 * this one goes on with the next voice.
 */
const shown = new Map<Nudge['picture'], number>();

/** The voice in which a picture says its line the next time it is shown here. */
function nextVoice(nudge: Nudge): Voice {
  return voiceOf(nudge, shown.get(nudge.picture) ?? 0);
}

function pictureOf(nudge: Nudge): string {
  return `${import.meta.env.BASE_URL}sound/${nudge.picture}.webp`;
}

/**
 * The pictures fetched ahead. They are kept here, because a browser may drop a picture that
 * nothing holds, and would then have to fetch it again at the moment it is shown.
 */
const ahead = new Map<Nudge['picture'], HTMLImageElement>();

function fetchAhead(nudge: Nudge): void {
  if (ahead.has(nudge.picture)) return;
  const picture = new Image();
  picture.src = pictureOf(nudge);
  ahead.set(nudge.picture, picture);
}

function stillScreen(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** One pass of a picture: `bottom` is how far above the foot of the screen it stands, in px. */
interface Pass {
  nudge: Nudge;
  voice: Voice;
  bottom: number;
  n: number;
}

export default function NudgeShow({
  game,
  floor,
}: {
  game: GameView;
  floor?: RefObject<HTMLElement | null> | undefined;
}) {
  const [pass, setPass] = useState<Pass | null>(null);
  const timers = useRef<number[]>([]);
  const wait = waitOf(game);
  const nudge = nudgeOf(game);

  useEffect(() => {
    const stop = listenForTaps();
    const pending = timers.current;
    return () => {
      stop();
      for (const timer of pending) window.clearTimeout(timer);
      // The room left in the middle of a line: it goes quiet.
      for (const { voices } of NUDGES) for (const { sound } of voices) hush(sound);
    };
  }, []);

  useEffect(() => {
    if (wait === null) return;
    const load = window.setTimeout(() => {
      preloadSounds([nextVoice(nudge).sound]);
      fetchAhead(nudge);
    }, NUDGE_AFTER_MS - NUDGE_LOAD_MS);
    const start = window.setTimeout(() => {
      const later = (ms: number, then: () => void) =>
        timers.current.push(window.setTimeout(then, ms));
      const top = floor?.current?.getBoundingClientRect().top;
      const bottom = top === undefined ? 0 : Math.max(0, Math.round(window.innerHeight - top));
      const voice = nextVoice(nudge);
      shown.set(nudge.picture, (shown.get(nudge.picture) ?? 0) + 1);
      setPass((last) => ({ nudge, voice, bottom, n: (last?.n ?? 0) + 1 }));
      // The line comes as the picture stops; on a still screen it is there at once.
      later(stillScreen() ? 0 : ARRIVE_MS, () => play(voice.sound));
      later(leavesAt(voice) + LEAVE_MS, () => setPass(null));
    }, NUDGE_AFTER_MS);
    // The hint came in time, or the turn passed: this wait's nudge never comes.
    return () => {
      window.clearTimeout(load);
      window.clearTimeout(start);
    };
  }, [wait, nudge, floor]);

  if (!pass) return null;
  const [width, height] = pass.nudge.pixels;
  return (
    <img
      alt=""
      aria-hidden="true"
      className="nudge-pass pointer-events-none fixed left-0 z-40 max-w-none"
      data-from={pass.nudge.from}
      data-picture={pass.nudge.picture}
      data-sound={pass.voice.sound}
      data-testid="nudge"
      draggable={false}
      height={height}
      key={pass.n}
      src={pictureOf(pass.nudge)}
      style={
        {
          bottom: pass.bottom,
          '--nudge-leave': `${leavesAt(pass.voice)}ms`,
          // Never wider than a narrow phone has room for.
          '--nudge-w': `min(calc(var(--tv, 1px) * ${pass.nudge.width}), 86vw)`,
        } as CSSProperties
      }
      width={width}
    />
  );
}
