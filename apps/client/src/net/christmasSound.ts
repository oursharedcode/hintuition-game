// SPDX-License-Identifier: AGPL-3.0-only
//
// The game's first sounds, Christmas 2026 (D-29, D-33, HN-SND-2): Santa's and the reindeer's
// "Ho-ho-ho", the slide whistle, and the fireworks of a win. They start on, because the host asked
// for them by ticking the box, and each screen's sound button turns them off and on, remembered on
// the device. Off is heard at once: the fireworks last 5.6 s, and nobody waits them out. Only the
// Christmas file loads this (components/ChristmasDressing.tsx), so it is not in the first load
// (HN-NFR-1).
//
// The voices are the owner's own, from another of their games (`public/sounds/ho-ho-ho-*.mp3`).
// The whistle is "FX swanee whistle down.wav" by v0idation (Freesound 497093, CC0), from its
// Freesound preview: mono, turned down to the voices' loudness (about −22 LUFS) and faded out over
// its last 0.12 s. The Credits page names it. The fireworks of a win (D-33) are 5.6 s, from 19.7 s
// on, of "Fireworks Show with Crowd 3 (Short)" by CHallSmith (Freesound 870494, CC0), from its
// Freesound preview too: mono, levelled to about −20 LUFS and faded out over its last 0.9 s. The
// Credits page names it as well.
//
// A browser keeps a page silent until someone taps it or presses a key. So the sounds are played
// through one AudioContext, started again by every tap or key press on the page (`listenForTaps`):
// on a phone the player has tapped long before a card is revealed; a TV's Board screen sounds from
// the first press of its remote. A sound that comes while the page is still silent is dropped,
// never kept to burst out at the first tap. Best-effort throughout: without Web Audio, or with a
// file that fails, the game is silent, as it was before.

import type { Cue } from './festive.ts';

/** A reveal's cue, or the fireworks of a win. */
export type Sound = Cue | 'fireworks';

const FILES: Record<Sound, string> = {
  santa: 'christmas/santa/voice.mp3',
  reindeer: 'christmas/reindeer/voice.mp3',
  whistle: 'christmas/whistle.mp3',
  fireworks: 'christmas/fireworks.mp3',
};

const KEY = 'hintuition.sound';

let muted = readMuted();
const listeners = new Set<() => void>();

function readMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Called from the sound button's tap, so turning the sound on also lets the page sound. */
export function setMuted(value: boolean): void {
  muted = value;
  try {
    if (value) localStorage.setItem(KEY, 'off');
    else localStorage.removeItem(KEY);
  } catch {
    // Private mode: kept for this page only.
  }
  if (value) hush();
  else wake();
  for (const listener of listeners) listener();
}

type AudioContextCtor = new () => AudioContext;

let context: AudioContext | null | undefined;

function audio(): AudioContext | null {
  if (context !== undefined) return context;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  try {
    context = Ctor ? new Ctor() : null;
  } catch {
    context = null;
  }
  return context;
}

/** Inside a tap or a key press: lets the page sound from then on. */
function wake(): void {
  const ctx = audio();
  if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined);
}

/**
 * Wakes the sound on every tap and key press, not only the first: a phone may silence the page
 * again after a call or a while in the background. Returns the function that stops listening.
 */
export function listenForTaps(): () => void {
  const events = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  for (const name of events)
    document.addEventListener(name, wake, { capture: true, passive: true });
  return () => {
    for (const name of events) document.removeEventListener(name, wake, { capture: true });
  };
}

const buffers = new Map<Sound, Promise<AudioBuffer | null>>();

function buffer(cue: Sound): Promise<AudioBuffer | null> {
  let loading = buffers.get(cue);
  if (!loading) {
    const ctx = audio();
    loading = ctx
      ? fetch(`${import.meta.env.BASE_URL}${FILES[cue]}`)
          .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject()))
          .then((bytes) => ctx.decodeAudioData(bytes))
          .catch(() => null)
      : Promise.resolve(null);
    buffers.set(cue, loading);
  }
  return loading;
}

/** What sounds now, so that it can be cut short. */
const sounding = new Set<AudioBufferSourceNode>();

/**
 * Stops every sound at once: the sound button turned off, or a party of fireworks cut short by
 * the next game or by leaving the room (D-33).
 */
export function hush(): void {
  for (const source of sounding) {
    try {
      source.stop();
    } catch {
      // It had ended.
    }
  }
  sounding.clear();
}

/** Fetches the four sounds once, so the first reveal sounds on time. */
export function preloadSounds(): void {
  for (const cue of Object.keys(FILES) as Sound[]) void buffer(cue);
}

export function play(cue: Sound): void {
  if (muted) return;
  void buffer(cue).then((sound) => {
    const ctx = context;
    if (!sound || !ctx || ctx.state !== 'running' || muted) return;
    try {
      const source = ctx.createBufferSource();
      source.buffer = sound;
      source.connect(ctx.destination);
      source.onended = () => sounding.delete(source);
      source.start();
      sounding.add(source);
    } catch {
      // Silent, as before.
    }
  });
}
