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
// The two lines of the Hinter's nudge (D-52, net/nudge.ts) sound through here too, in a Russian
// interface alone and with no Christmas needed: each recording is fetched alone, shortly before
// it is said. The first line has three. Two are said by "Irina", a Russian voice of Windows: once
// raised by half and a little quicker (`ne_dumay_cartoon`), and once as it speaks
// (`ne_dumay_woman`). The third one, and the second line's only one, are the two recordings that
// the owner made, each cut to its line and raised by two semitones (`ne_dumay_higher`,
// `vremya_higher`). All four are mono, levelled to about −21 LUFS.
//
// A browser keeps a page silent until someone taps it or presses a key. So the sounds are played
// through one AudioContext, started again by every tap or key press on the page (`listenForTaps`):
// on a phone the player has tapped long before a card is revealed; a TV's Board screen sounds from
// the first press of its remote. A sound that comes while the page is still silent is dropped,
// never kept to burst out at the first tap. Best-effort throughout: without Web Audio, or with a
// file that fails, the game is silent, as it was before.

import type { Cue } from './festive.ts';
import type { NudgeSound } from './nudge.ts';

/** A reveal's cue, the fireworks of a win, or a line of the Hinter's nudge. */
export type Sound = Cue | 'fireworks' | NudgeSound;

const FILES: Record<Sound, string> = {
  santa: 'christmas/santa/voice.mp3',
  reindeer: 'christmas/reindeer/voice.mp3',
  whistle: 'christmas/whistle.mp3',
  fireworks: 'christmas/fireworks.mp3',
  ne_dumay_cartoon: 'sound/ne_dumay_cartoon.mp3',
  ne_dumay_woman: 'sound/ne_dumay_woman.mp3',
  ne_dumay_higher: 'sound/ne_dumay_higher.mp3',
  vremya_higher: 'sound/vremya_higher.mp3',
};

/** The four sounds of Christmas 2026. */
export const CHRISTMAS_SOUNDS: readonly Sound[] = ['santa', 'reindeer', 'whistle', 'fireworks'];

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

const TAPS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/** How many parts of the screen listen now: the Christmas dressing, the Hinter's nudge. */
let listening = 0;

/**
 * Wakes the sound on every tap and key press, not only the first: a phone may silence the page
 * again after a call or a while in the background. Returns the function that stops listening; the
 * page listens for as long as any caller has not stopped.
 */
export function listenForTaps(): () => void {
  if (listening++ === 0) {
    for (const name of TAPS)
      document.addEventListener(name, wake, { capture: true, passive: true });
  }
  let on = true;
  return () => {
    if (!on) return;
    on = false;
    if (--listening > 0) return;
    for (const name of TAPS) document.removeEventListener(name, wake, { capture: true });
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
const sounding = new Map<AudioBufferSourceNode, Sound>();

/**
 * Stops every sound at once: the sound button turned off, or a party of fireworks cut short by
 * the next game or by leaving the room (D-33). With `only`, stops that sound alone.
 */
export function hush(only?: Sound): void {
  for (const [source, cue] of [...sounding]) {
    if (only !== undefined && cue !== only) continue;
    try {
      source.stop();
    } catch {
      // It had ended.
    }
    sounding.delete(source);
  }
}

/** Fetches these sounds once, so each sounds on time when it is called for. */
export function preloadSounds(cues: readonly Sound[]): void {
  for (const cue of cues) void buffer(cue);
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
      sounding.set(source, cue);
    } catch {
      // Silent, as before.
    }
  });
}
