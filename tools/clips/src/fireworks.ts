// SPDX-License-Identifier: AGPL-3.0-only
//
// The fireworks around the closing of an everyday clip. They move as the game's own do
// (components/Fireworks.tsx), but those are drawn one frame after another, and here every frame can
// be drawn on its own. The colours are the two teams', lightened, and white (D-2).

/** A shell that bursts at a second of the scene, at a place on the stage. */
export interface Burst {
  at: number;
  x: number;
  y: number;
  size: number;
}

/** The second of the scene at which the sound, christmas/fireworks.mp3, starts. */
export const BANGS_AT = 0.1;

/**
 * One for each bang of the sound, large for the loud ones. They are around the logo at first, and
 * from the third second on around the QR code too.
 */
export const BURSTS: readonly Burst[] = [
  { at: 0.2, x: 150, y: 160, size: 1.25 },
  { at: 0.72, x: 400, y: 150, size: 1.25 },
  { at: 1.04, x: 262, y: 90, size: 0.7 },
  { at: 1.24, x: 90, y: 690, size: 0.85 },
  { at: 1.44, x: 330, y: 740, size: 1.25 },
  { at: 1.64, x: 480, y: 620, size: 0.7 },
  { at: 1.98, x: 120, y: 845, size: 1.25 },
  { at: 2.44, x: 478, y: 560, size: 0.7 },
  { at: 2.74, x: 62, y: 545, size: 0.7 },
  { at: 3.02, x: 390, y: 870, size: 0.7 },
  { at: 3.26, x: 455, y: 100, size: 1.25 },
  { at: 3.6, x: 66, y: 650, size: 0.7 },
  { at: 3.9, x: 85, y: 105, size: 1.25 },
  { at: 4.18, x: 440, y: 850, size: 1.25 },
  { at: 4.7, x: 130, y: 860, size: 1.25 },
  { at: 5.18, x: 475, y: 580, size: 1 },
  { at: 5.34, x: 65, y: 560, size: 0.8 },
];

/** Draws the sky at a second. The page gets this function as text, so it is complete in itself. */
export function drawSky(pen: CanvasRenderingContext2D, t: number, bursts: readonly Burst[]): void {
  /** The colour of a tail, and a lighter tint of it for the spark itself. */
  const COLOURS = [
    ['rgb(113 154 242)', 'rgb(190 208 249)'],
    ['rgb(239 130 73)', 'rgb(249 205 182)'],
    ['rgb(255 255 255)', 'rgb(255 255 255)'],
  ] as const;
  const { canvas } = pen;
  /** A hundredth of the stage's width. */
  const UNIT = 5.4;
  const FOOT = 960;
  const CLIMB_SEC = 0.5;
  const DRAG = 2.2;
  /** The speed at which a spark falls in the end. */
  const FALL = (24 * UNIT) / DRAG;
  /** So many sixtieths of a second a light can still be seen where it was. */
  const TAIL = 24;

  const scale = canvas.height / FOOT;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.setTransform(scale, 0, 0, scale, 0, 0);

  /** A light that goes its way and fades, with its tail. */
  const light = (
    age: number,
    life: number,
    [tail, spark]: (typeof COLOURS)[number],
    way: (age: number) => readonly [x: number, y: number],
  ) => {
    for (let j = TAIL; j > 0; j--) {
      const from = Math.max(0, age - j / 60);
      const to = age - (j - 1) / 60;
      if (to <= 0 || from >= life) continue;
      const left = 1 - from / life;
      pen.strokeStyle = j < 3 ? spark : tail;
      pen.globalAlpha = Math.min(1, left * 1.6) * Math.exp((-9 * (j - 1)) / 60);
      pen.lineWidth = UNIT * (0.6 + 0.7 * left);
      pen.lineCap = j === 1 ? 'round' : 'butt';
      pen.beginPath();
      pen.moveTo(...way(from));
      pen.lineTo(...way(to));
      pen.stroke();
    }
  };

  bursts.forEach(({ at, x, y, size }, n) => {
    const age = t - at;
    const colour = COLOURS[n % COLOURS.length]!;
    const inner = COLOURS[(n + 1) % COLOURS.length]!;
    light(age + CLIMB_SEC, 2 * CLIMB_SEC, colour, (since) => {
      const up = Math.min(1, since / CLIMB_SEC);
      return [x, FOOT + (y - FOOT) * up];
    });
    if (age < 0) return;

    /** The same numbers in every frame (mulberry32). */
    let a = 2026 + n;
    const random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let r = Math.imul(a ^ (a >>> 15), 1 | a);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
    const ring = random() < 0.3;
    const sparks = Math.round(60 * size);
    for (let i = 0; i < sparks; i++) {
      const angle = (i / sparks) * Math.PI * 2 + random() * 0.2;
      const core = !ring && i % 3 === 0;
      const speed = UNIT * size * (core ? 26 : 62) * (ring ? 1 : 0.55 + random() * 0.45);
      light(age, 1 + random() * 0.5, core ? inner : colour, (since) => {
        const slowed = (1 - Math.exp(-DRAG * since)) / DRAG;
        return [
          x + Math.cos(angle) * speed * slowed,
          y + (Math.sin(angle) * speed - FALL) * slowed + FALL * since,
        ];
      });
    }

    const flash = 1 - age / 0.25;
    if (flash > 0) {
      const r = 60 * size;
      const glow = pen.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, 'rgb(255 255 255)');
      glow.addColorStop(1, 'rgb(255 255 255 / 0)');
      pen.globalAlpha = flash;
      pen.fillStyle = glow;
      pen.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });

  // Everything glows: the picture once more, out of focus. It lies underneath, because two layers
  // of orange light would add up to yellow, which is no colour of the game.
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = 'destination-over';
  pen.filter = 'blur(10px) opacity(1.6)';
  pen.drawImage(canvas, 0, 0);
  pen.filter = 'none';
  pen.globalCompositeOperation = 'source-over';
}
