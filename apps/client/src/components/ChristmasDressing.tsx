// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-29, HN-SND-2), the file Christmas.tsx fetches only while the host's setting is
// on (HN-NFR-1): the snow (Snowfall.tsx), and on each reveal Santa or the reindeer walking in, or
// the slide whistle (net/festive.ts says which, net/christmasSound.ts plays it); and the sound
// button.
//
// The characters are the owner's own, from another of their games: the four pictures of each
// (`public/santa/`, `public/reindeer/`) and the bones that join them (`SANTA` and `REINDEER` in
// videoCharacter.ts), there drawn on a canvas, here put together from <img>s as that game's
// ChristmasSitter does. They keep their own colours, an exception to D-2 for these two alone
// (D-29). A character walks in from the right along the foot of the screen, stops in the middle,
// waves and says "Ho-ho-ho" in a bubble and aloud, then walks out to the left: 5 s in all
// (`xmas-*` in styles/index.css). It takes no taps. Under prefers-reduced-motion it stands in the
// middle, still, and says it (HN-UI-8). A reveal that comes while one is on screen sounds, but
// starts no second walk.
//
// When a game is won (D-33) both come, on every screen: Santa from the left and the reindeer from
// the right. They stop side by side in the middle, put their arms up and shout "Hurray!" three
// times, in a bubble; the snow stops, and fireworks (Fireworks.tsx) fill the screen for 5 s, with
// their sound. Then the two walk out and the snow is back (`Party`, and `xmas-come` and the rules
// after it in styles/index.css). The shout has no voice: the two voices only say "Ho-ho-ho".

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import type { GameView } from '@hintuition/shared';
import {
  hush,
  isMuted,
  listenForTaps,
  play,
  preloadSounds,
  setMuted,
  subscribeMuted,
} from '../net/christmasSound.ts';
import { cueOf, wonNow, type Character, type Cue } from '../net/festive.ts';
import Fireworks from './Fireworks.tsx';
import Snowfall from './Snowfall.tsx';

interface Size {
  w: number;
  h: number;
}

/** The other game's rig, in its own px: each picture ships at twice that. */
interface Rig {
  torso: Size;
  /** How far below the picture's top edge the neck is. */
  head: Size & { pivotY: number };
  arm: Size;
  leg: Size;
  hipX: number;
  hipY: number;
  shoulderX: number;
  shoulderY: number;
  neckY: number;
}

const RIGS: Record<Character, Rig> = {
  santa: {
    torso: { w: 94, h: 92 },
    head: { w: 110, h: 132, pivotY: 96 },
    arm: { w: 22, h: 64 },
    leg: { w: 26, h: 44 },
    hipX: 18,
    hipY: 40,
    shoulderX: 40,
    shoulderY: -28,
    neckY: -30,
  },
  reindeer: {
    torso: { w: 84, h: 84 },
    head: { w: 110, h: 100, pivotY: 98 },
    arm: { w: 20, h: 66 },
    leg: { w: 22, h: 54 },
    hipX: 16,
    hipY: 36,
    shoulderX: 31,
    shoulderY: -27,
    neckY: -34,
  },
};

const PARTS = ['torso', 'head', 'arm', 'leg'] as const;

/** How big a character is drawn: some 170 px from antlers to feet on a phone. */
const SCALE = 0.8;
/** The frame's width, the head's. */
const FRAME_W = 110;
/** As in styles/index.css: the walk takes 5 s, and the character stops at 28 % of it. */
const WALK_MS = 5000;
const STOP_MS = 1400;

/** The party of a win, as in styles/index.css: the walk in, the fireworks, the walk out. */
const PARTY_IN_MS = 1400;
const PARTY_SHOW_MS = 5000;
const PARTY_OUT_MS = 1400;
type Phase = 'in' | 'show' | 'out';
/** Between the two at the party, in the rig's px: room for the hands they put up. */
const PARTY_GAP = 44;

/** A length of the rig, in px on a phone and a share of the screen on a Board screen. */
function px(n: number): string {
  return `calc(var(--tv, 1px) * ${Math.round(n * SCALE * 10) / 10})`;
}

function picture(character: Character, part: (typeof PARTS)[number]): string {
  return `${import.meta.env.BASE_URL}christmas/${character}/${part}.png`;
}

function stillScreen(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export default function ChristmasDressing({ game }: { game: GameView | undefined }) {
  const [walker, setWalker] = useState<{ character: Character; n: number } | null>(null);
  const [party, setParty] = useState<{ phase: Phase; still: boolean; n: number } | null>(null);
  const [cue, setCue] = useState<{ cue: Cue | 'win'; n: number } | null>(null);
  const before = useRef(game);
  const walking = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    preloadSounds();
    // The pictures too, so a character never walks in with half its body.
    for (const character of Object.keys(RIGS) as Character[]) {
      for (const part of PARTS) new Image().src = picture(character, part);
    }
    const stop = listenForTaps();
    const pending = timers.current;
    return () => {
      stop();
      for (const timer of pending) window.clearTimeout(timer);
      // The room left, or the host's box unticked, in the middle of the fireworks: they go quiet.
      hush();
    };
  }, []);

  useEffect(() => {
    const was = before.current;
    before.current = game;
    const later = (ms: number, then: () => void) =>
      timers.current.push(window.setTimeout(then, ms));
    /** Nothing that was to come comes. The list itself stays: the clean-up above holds it. */
    const forget = () => {
      for (const timer of timers.current) window.clearTimeout(timer);
      timers.current.length = 0;
      walking.current = false;
    };
    const next = cueOf(was, game);

    if (wonNow(was, game)) {
      // The party takes the screen, so a character still walking for an earlier card goes. The
      // card that ended the game brings no walk of its own, but a wrong one keeps its whistle.
      forget();
      setWalker(null);
      setCue((last) => ({ cue: 'win', n: (last?.n ?? 0) + 1 }));
      if (next === 'whistle') play(next);
      // On a still screen the two stand in the middle from the start, and are gone at the end.
      const still = stillScreen();
      const arrive = still ? 0 : PARTY_IN_MS;
      setParty((last) => ({ phase: still ? 'show' : 'in', still, n: (last?.n ?? 0) + 1 }));
      later(arrive, () => {
        play('fireworks');
        setParty((now) => now && { ...now, phase: 'show' });
      });
      later(arrive + PARTY_SHOW_MS, () =>
        setParty((now) => (now && !still ? { ...now, phase: 'out' } : null)),
      );
      if (!still) later(arrive + PARTY_SHOW_MS + PARTY_OUT_MS, () => setParty(null));
      return;
    }
    if (was?.phase === 'over' && game?.phase !== 'over') {
      // The next game began while the party was still on: it ends at once, and so does its sound.
      forget();
      setParty(null);
      hush();
    }
    if (!next) return;
    setCue((last) => ({ cue: next, n: (last?.n ?? 0) + 1 }));
    if (next === 'whistle') {
      play(next);
      return;
    }
    if (walking.current) {
      play(next);
      return;
    }
    walking.current = true;
    setWalker((last) => ({ character: next, n: (last?.n ?? 0) + 1 }));
    // The voice comes as the character stops; on a still screen it is there at once.
    later(stillScreen() ? 0 : STOP_MS, () => play(next));
    later(WALK_MS, () => {
      walking.current = false;
      setWalker(null);
    });
  }, [game]);

  return (
    <div
      className="contents"
      data-cue={cue?.cue ?? ''}
      data-party={party?.phase ?? ''}
      data-testid="christmas"
    >
      <Snowfall off={party?.phase === 'show'} />
      {walker && <Walker character={walker.character} key={walker.n} />}
      {party && <Party key={party.n} phase={party.phase} still={party.still} />}
    </div>
  );
}

/** The classes that move a character's limbs: its two legs, then its two arms. */
interface Swing {
  legs: readonly [string, string];
  /** The arm on the screen's right, and the one on its left. */
  arms: readonly [string, string];
}

const WALKING: Swing = { legs: ['xmas-step', 'xmas-step-back'], arms: ['xmas-step', 'xmas-wave'] };
const COMING: Swing = {
  legs: ['xmas-pace', 'xmas-pace-back'],
  arms: ['xmas-pace', 'xmas-pace-back'],
};
const CHEERING: Swing = { legs: ['', ''], arms: ['xmas-up-right', 'xmas-up-left'] };

/** From the top of the head to the feet, in the rig's px. */
function heightOf(character: Character): number {
  const rig = RIGS[character];
  return rig.head.pivotY - rig.neckY + rig.hipY + rig.leg.h;
}

/**
 * A character, in a frame as wide as its head and as tall as from the top of the head to the
 * feet: its torso's centre is where the rig puts it, and every part hangs from its joint.
 */
function Body({ character, swing }: { character: Character; swing: Swing }) {
  const rig = RIGS[character];
  const cx = FRAME_W / 2;
  const cy = rig.head.pivotY - rig.neckY;
  const limb = (part: 'arm' | 'leg', x: number, y: number, move: string, size: Size): ReactNode => (
    <img
      alt=""
      className={`absolute max-w-none ${move}`}
      draggable={false}
      src={picture(character, part)}
      style={{ left: px(x - size.w / 2), top: px(y), width: px(size.w), height: px(size.h) }}
    />
  );
  return (
    <>
      {limb('leg', cx - rig.hipX, cy + rig.hipY, swing.legs[0], rig.leg)}
      {limb('leg', cx + rig.hipX, cy + rig.hipY, swing.legs[1], rig.leg)}
      <img
        alt=""
        className="absolute max-w-none"
        draggable={false}
        src={picture(character, 'torso')}
        style={{
          left: px(cx - rig.torso.w / 2),
          top: px(cy - rig.torso.h / 2),
          width: px(rig.torso.w),
          height: px(rig.torso.h),
        }}
      />
      {limb('arm', cx + rig.shoulderX, cy + rig.shoulderY, swing.arms[0], rig.arm)}
      {limb('arm', cx - rig.shoulderX, cy + rig.shoulderY, swing.arms[1], rig.arm)}
      <img
        alt=""
        className="absolute max-w-none"
        draggable={false}
        src={picture(character, 'head')}
        style={{
          left: px(cx - rig.head.w / 2),
          top: px(cy + rig.neckY - rig.head.pivotY),
          width: px(rig.head.w),
          height: px(rig.head.h),
        }}
      />
    </>
  );
}

const BUBBLE =
  'rounded-full border-3 border-ink bg-paper px-4 py-1 font-bold whitespace-nowrap text-ink';
const BUBBLE_TAIL =
  'absolute top-full left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r-3 border-b-3 border-ink bg-paper';

/** The character of one reveal: in from the right, "Ho-ho-ho" in the middle, out to the left. */
function Walker({ character }: { character: Character }) {
  return (
    <div
      aria-hidden="true"
      className="xmas-walker pointer-events-none fixed bottom-0 left-0 z-40"
      data-character={character}
      data-testid="xmas-walker"
      style={
        {
          width: px(FRAME_W),
          height: px(heightOf(character)),
          '--xmas-stop': `calc(50vw - ${px(FRAME_W / 2)})`,
          '--xmas-gone': px(-FRAME_W * 1.6),
        } as CSSProperties
      }
    >
      <span
        className={`xmas-bubble absolute bottom-full left-1/2 mb-3 -translate-x-1/2 ${BUBBLE}`}
        style={{ fontSize: px(30) }}
      >
        Ho-ho-ho
        <span className={BUBBLE_TAIL} />
      </span>
      <Body character={character} swing={WALKING} />
    </div>
  );
}

/**
 * The party of a win (D-33). Santa comes from the left and the reindeer from the right, and they
 * stop side by side in the middle. For as long as the fireworks last their arms are up, and
 * "Hurray!" pops up above them three times, in the interface's language, on a page dimmed to a
 * night sky. Then each goes back the way it came. None of it takes a tap.
 */
function Party({ phase, still }: { phase: Phase; still: boolean }) {
  const { t } = useTranslation();
  const show = phase === 'show';
  const move = phase === 'in' ? 'xmas-come' : phase === 'out' ? 'xmas-go' : '';
  const guest = (character: Character, from: string, stop: string): ReactNode => (
    <div
      aria-hidden="true"
      className={`xmas-guest pointer-events-none fixed bottom-0 left-0 z-40 ${move}`}
      data-character={character}
      data-testid="xmas-guest"
      style={
        {
          width: px(FRAME_W),
          height: px(heightOf(character)),
          '--xmas-from': from,
          '--xmas-stop': stop,
        } as CSSProperties
      }
    >
      <Body character={character} swing={show ? CHEERING : COMING} />
    </div>
  );
  return (
    <>
      {show && (
        <div
          aria-hidden="true"
          className="xmas-night pointer-events-none fixed inset-0 z-40 bg-ink/80"
          data-testid="xmas-night"
        />
      )}
      {guest('santa', px(-FRAME_W * 1.6), `calc(50vw - ${px(FRAME_W + PARTY_GAP / 2)})`)}
      {guest('reindeer', '100vw', `calc(50vw + ${px(PARTY_GAP / 2)})`)}
      {show && (
        <span
          aria-hidden="true"
          className={`xmas-cheer pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 ${BUBBLE}`}
          data-testid="xmas-cheer"
          style={{ bottom: px(heightOf('reindeer') + 16), fontSize: px(30) }}
        >
          {t('room.hurray')}
          <span className={BUBBLE_TAIL} />
        </span>
      )}
      {show && <Fireworks ms={PARTY_SHOW_MS} still={still} />}
    </>
  );
}

/** Sound on or off for this device (D-29): a speaker, crossed out when off. */
export function SoundButton() {
  const { t } = useTranslation();
  const off = useSyncExternalStore(subscribeMuted, isMuted);
  return (
    <button
      aria-label={t('room.sound')}
      aria-pressed={!off}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ink/60"
      data-testid="sound"
      onClick={() => setMuted(!off)}
      title={t('room.sound')}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {off ? (
          <path d="M16 9l5 6M21 9l-5 6" />
        ) : (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        )}
      </svg>
    </button>
  );
}
