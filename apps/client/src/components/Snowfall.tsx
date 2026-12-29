// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-29, HN-SND-2): big snow crystals fall slowly over every screen of the room,
// swaying and turning, in a tint of blue. The owner's own, from another of their games (`Snowfall`
// in its ChristmasDressing.tsx), recoloured to D-2. It is part of ChristmasDressing.tsx, loaded
// only while the setting is on, so it is not in the first load (HN-NFR-1). Under
// prefers-reduced-motion each crystal lies still where it rests (HN-UI-8; the `snow-*` rules in
// styles/index.css). On a Board screen the crystals grow with the screen, as everything in `.tv`
// does. While the fireworks of a win are up (D-33) the snow stops: `off` hides it, and it is back
// when they end.

import type { CSSProperties } from 'react';

/** left %, size px, fall s, delay s, where it rests without motion (top %). */
const FLAKES: readonly (readonly [number, number, number, number, number])[] = [
  [4, 50, 22, -3, 12],
  [12, 34, 17, -11, 64],
  [20, 66, 26, -19, 38],
  [29, 42, 19, -6, 84],
  [37, 58, 24, -14, 20],
  [45, 32, 16, -2, 56],
  [53, 72, 28, -22, 74],
  [61, 40, 18, -9, 8],
  [69, 56, 23, -16, 46],
  [77, 38, 20, -4, 90],
  [85, 62, 27, -12, 28],
  [93, 44, 21, -18, 66],
  [33, 30, 15, -8, 4],
  [72, 48, 25, -1, 18],
];

const ARM = (
  <>
    <path d="M0 0 V-44" />
    <path d="M0 -18 L-10 -28 M0 -18 L10 -28" />
    <path d="M0 -31 L-7 -38 M0 -31 L7 -38" />
  </>
);

const ARMS = [0, 60, 120, 180, 240, 300].map((angle) => (
  <g key={angle} transform={`rotate(${angle})`}>
    {ARM}
  </g>
));

/** A white edge keeps a crystal seen on a page tinted by the turn's team (D-21). */
function Crystal({ size }: { size: number }) {
  const side = `calc(var(--tv, 1px) * ${size})`;
  return (
    <svg
      className="snow-spin block"
      fill="none"
      strokeLinecap="round"
      style={{ width: side, height: side }}
      viewBox="-50 -50 100 100"
    >
      <g className="stroke-paper" strokeWidth="9">
        {ARMS}
      </g>
      <g className="stroke-blue/45" strokeWidth="4.5">
        {ARMS}
      </g>
    </svg>
  );
}

export default function Snowfall({ off = false }: { off?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 overflow-hidden motion-safe:transition-opacity motion-safe:duration-500 ${off ? 'opacity-0' : ''}`}
      data-testid="snowfall"
    >
      {FLAKES.map(([left, size, fall, delay, rest], index) => (
        <span
          className="snow-flake"
          key={index}
          style={
            {
              left: `${left}%`,
              animationDuration: `${fall}s`,
              animationDelay: `${delay}s`,
              '--snow-rest': `${rest}%`,
              '--snow-spin': `${fall * 1.6}s`,
              '--snow-sway': `${4 + (index % 4)}s`,
            } as CSSProperties
          }
        >
          <span className="snow-sway block">
            <Crystal size={size} />
          </span>
        </span>
      ))}
    </div>
  );
}
