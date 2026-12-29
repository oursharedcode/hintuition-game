// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-33): the fireworks of a win, in front of everything while the party shows
// them. Our own, drawn on a canvas: shells climb from the foot of the screen and burst into sparks
// that fall and fade. Their colours are the one palette outside D-2: styles/tokens.css names them,
// and `.xmas-sky` (styles/index.css) hands them over, so no colour is named here. Every screen
// draws the same show, since each starts it from the same numbers. Part of ChristmasDressing.tsx's
// file, so never in the first load (HN-NFR-1). It takes no taps. Under prefers-reduced-motion it
// is one still picture of bursts (HN-UI-8).

import { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  colour: string;
}

interface Shell {
  x: number;
  y: number;
  /** Where it bursts. */
  top: number;
  speed: number;
  colour: string;
}

/** No shell leaves the ground this long before the end, so the sky is clear by then. */
const QUIET_S = 1.3;
/** A shell's climb. */
const CLIMB_S = 0.5;
/** The most pixels across the canvas: a TV's browser is slow, and sparks need no more. */
const MAX_WIDTH = 1280;

/** The same numbers on every screen (mulberry32). */
function numbers(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `ms`: how long the show lasts. `still`: one picture, nothing moving. */
export default function Fireworks({ ms, still }: { ms: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen) return;
    const colours = getComputedStyle(canvas)
      .getPropertyValue('--xmas-sparks')
      .split(',')
      .map((colour) => colour.trim())
      .filter(Boolean);
    if (colours.length === 0) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2, MAX_WIDTH / window.innerWidth);
    const w = (canvas.width = Math.round(window.innerWidth * ratio));
    const h = (canvas.height = Math.round(window.innerHeight * ratio));
    // Every length is a share of the screen's shorter side, so a phone and a TV see the same show.
    const u = Math.min(w, h) / 100;
    const random = numbers(2026);
    const pick = () => colours[Math.floor(random() * colours.length)] ?? '';

    const sparks: Spark[] = [];
    const shells: Shell[] = [];
    let time = 0;
    let nextShell = 0.25;

    const burst = (x: number, y: number, colour: string) => {
      const ring = random() < 0.3;
      const inner = random() < 0.5 ? pick() : colour;
      const count = 56;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + random() * 0.2;
        const core = !ring && i % 3 === 0;
        const speed = u * (core ? 26 : 62) * (ring ? 1 : 0.55 + random() * 0.45);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 1 + random() * 0.5,
          colour: core ? inner : colour,
        });
      }
    };

    const launch = () => {
      const top = h * (0.14 + random() * 0.32);
      shells.push({
        x: w * (0.12 + random() * 0.76),
        y: h,
        top,
        speed: (h - top) / CLIMB_S,
        colour: pick(),
      });
    };

    const dot = (x: number, y: number, r: number, colour: string, alpha: number) => {
      pen.globalAlpha = alpha;
      pen.fillStyle = colour;
      pen.beginPath();
      pen.arc(x, y, r, 0, Math.PI * 2);
      pen.fill();
    };

    const step = (dt: number) => {
      time += dt;
      while (!still && time >= nextShell && time < ms / 1000 - QUIET_S) {
        launch();
        nextShell += 0.24 + random() * 0.3;
      }
      // What was drawn fades a little each frame, which leaves every spark its tail.
      pen.globalCompositeOperation = 'destination-out';
      pen.globalAlpha = 1 - Math.exp(-dt * 9);
      pen.fillRect(0, 0, w, h);
      pen.globalCompositeOperation = 'lighter';

      for (let i = shells.length - 1; i >= 0; i--) {
        const shell = shells[i]!;
        shell.y -= shell.speed * dt;
        if (shell.y <= shell.top) {
          burst(shell.x, shell.top, shell.colour);
          shells.splice(i, 1);
        } else {
          dot(shell.x, shell.y, u * 0.5, shell.colour, 0.9);
        }
      }
      const drag = Math.exp(-dt * 2.2);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]!;
        spark.age += dt;
        if (spark.age >= spark.life) {
          sparks.splice(i, 1);
          continue;
        }
        spark.vx *= drag;
        spark.vy = spark.vy * drag + u * 24 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        const left = 1 - spark.age / spark.life;
        dot(spark.x, spark.y, u * (0.35 + 0.4 * left), spark.colour, Math.min(1, left * 1.6));
      }
      pen.globalAlpha = 1;
    };

    // The show opens with two bursts already in the sky.
    burst(w * 0.3, h * 0.26, pick());
    burst(w * 0.7, h * 0.36, pick());

    if (still) {
      burst(w * 0.5, h * 0.18, pick());
      // Drawn at once, as far as half a second takes them: a picture, not a film.
      for (let i = 0; i < 30; i++) step(1 / 60);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // A screen that was away for a moment does not make the sparks jump.
      step(Math.min(0.05, (now - last) / 1000));
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [ms, still]);

  return (
    <canvas
      aria-hidden="true"
      className="xmas-sky pointer-events-none fixed inset-0 z-50 size-full"
      data-testid="fireworks"
      ref={ref}
    />
  );
}
