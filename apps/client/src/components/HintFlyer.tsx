// SPDX-License-Identifier: AGPL-3.0-only
//
// A new hint pops up in the middle of the screen, in front of everything, for three seconds, in
// a frame 8 px thick of its team's colour (D-53); then it flies to the hint line and shrinks
// into it (D-21). With reduced motion it fades in and out where it is (HN-UI-8). It repeats what
// the hint line says, so screen readers skip it, and taps go through it: the board stays usable
// underneath.

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameView, Team } from '@hintuition/shared';
import { hintKey, TEAM_MARK } from '../net/game.ts';
import { TEAM_TEXT } from './Scoreboard.tsx';
import { useWordLang } from './word-lang.ts';

/** How long a new hint stays in the middle, then how long it takes to reach the hint line. */
const HOLD_MS = 3000;
const FLY_MS = 700;
const FADE_MS = 250;

const BORDER: Record<Team, string> = { blue: 'border-blue', orange: 'border-orange' };

export interface Flight {
  key: number;
  team: Team;
  word: string;
  count: number;
}

/**
 * The hint in flight, from when it arrives until it lands. A hint already up when the screen
 * opened (a reload, a late join) does not fly; one whose turn ends in flight is dropped.
 */
export function useHintFlight(game: GameView) {
  const key = hintKey(game);
  const [seen, setSeen] = useState(key);
  const [flight, setFlight] = useState<Flight | null>(null);
  if (key !== seen) {
    // Set while rendering, from the previous render's key, as React advises for this case.
    setSeen(key);
    setFlight(
      game.hint && key
        ? { key, team: game.turn, word: game.hint.word, count: game.hint.count }
        : null,
    );
  }
  const land = useCallback(() => setFlight(null), []);
  return { flight, land };
}

/** Give it `key={flight.key}`, so that a newer hint starts again from the middle. */
export function HintFlyer({
  flight,
  target,
  large = false,
  onLand,
}: {
  flight: Flight;
  /** The hint line's word, where this one lands. */
  target: RefObject<HTMLElement | null>;
  large?: boolean;
  onLand: () => void;
}) {
  const { t } = useTranslation();
  const lang = useWordLang();
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let moves: Animation[] = [];
    const timer = window.setTimeout(() => {
      moves = leave(box.current, text.current, target.current, [frame.current, caption.current]);
      if (moves[0]) moves[0].onfinish = onLand;
      else onLand();
    }, HOLD_MS);
    return () => {
      window.clearTimeout(timer);
      for (const move of moves) move.cancel();
    };
  }, [target, onLand]);

  const { team } = flight;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="relative max-w-full px-8 py-5 text-center motion-safe:animate-pop motion-reduce:animate-fade"
        data-team={team}
        data-testid="hint-flyer"
        ref={box}
      >
        <div
          className={`absolute inset-0 rounded-2xl border-8 bg-paper shadow-xl shadow-ink/30 ${BORDER[team]}`}
          ref={frame}
        />
        <p className={`relative font-semibold ${large ? 'text-2xl' : 'text-lg'}`} ref={caption}>
          <span className={TEAM_TEXT[team]}>{TEAM_MARK[team]}</span> {t(`game.hintFrom.${team}`)}
        </p>
        <p
          className={`relative font-bold break-words ${large ? 'text-7xl' : 'text-5xl'}`}
          lang={lang}
          ref={text}
        >
          {t('game.hintLine', { word: flight.word, count: flight.count })}
        </p>
      </div>
    </div>
  );
}

/**
 * Takes the hint from the middle to the hint line: the box shrinks to the line's text size and
 * moves so that its text lands on the line's, while its frame and caption fade. With reduced
 * motion, or no hint line to go to, it only fades. Returns the animations, the box's first.
 */
function leave(
  box: HTMLElement | null,
  text: HTMLElement | null,
  target: HTMLElement | null,
  fading: (HTMLElement | null)[],
): Animation[] {
  if (!box || !text) return [];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scale = target
    ? parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(text).fontSize)
    : NaN;
  if (still || !target || !(scale > 0 && scale < 1)) {
    const fade = { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' } as const;
    return [box.animate([{ opacity: 1 }, { opacity: 0 }], fade)];
  }
  const from = box.getBoundingClientRect();
  const word = text.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  // The box shrinks about its own centre, so its text's centre moves to c + scale·(w − c);
  // the shift puts that on the centre of the hint line's word. The frame backs the text while
  // it crosses the board, and fades only near the end.
  const cx = from.left + from.width / 2;
  const cy = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - cx - scale * (word.left + word.width / 2 - cx);
  const dy = to.top + to.height / 2 - cy - scale * (word.top + word.height / 2 - cy);
  const fly = {
    duration: FLY_MS,
    easing: 'cubic-bezier(0.5, 0, 0.2, 1)',
    fill: 'forwards',
  } as const;
  return [
    box.animate(
      [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }],
      fly,
    ),
    ...fading.flatMap((el) =>
      el ? [el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], fly)] : [],
    ),
  ];
}
