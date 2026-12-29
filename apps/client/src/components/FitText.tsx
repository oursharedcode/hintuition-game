// SPDX-License-Identifier: AGPL-3.0-only
//
// One line of text that shrinks to fit its box: from `max` px down to 12 px (HN-UI-4, design
// §7.4). It never wraps. A word wider than its box is also drawn a little narrower, so a long
// word stays about a seventh larger than shrinking alone would leave it (D-26). A word too wide
// even at 12 px is narrowed further, for Tamil's long words (T-7.4); past that it is cut with an
// ellipsis, never spilled. A word whose marks reach past the card's top or bottom shrinks too: some
// in Hindi and Bengali hang so low that a TV's flat cards cannot hold them at full size.
//
// `lost` is for a Hinter's own screen (D-33), where a card's border is twice as thick and takes
// that many px of the word's room. The word is sized as if it still had them, so its font is what
// it was with the thinner border, and it is then narrowed by the difference. So no word is cut
// that was not cut before.

import { useLayoutEffect, useRef } from 'react';

const MIN_PX = 12;
/** The narrowest a word is drawn while it can still shrink, as a share of its own width. */
const NARROW = 0.88;
/** The narrowest at 12 px. */
const NARROWEST = 0.75;
/** Kept clear of marks at the card's top and bottom, its border included. */
const EDGE_PX = 3;

/**
 * Whether the ink of `text`, in a box whose text begins at `top`, reaches past the card, less
 * `edge` px at its top and bottom.
 */
function tooTall(
  pen: CanvasRenderingContext2D | null,
  inner: Element,
  top: number,
  card: Element,
  edge: number,
) {
  if (!pen) return false;
  pen.font = getComputedStyle(inner).font;
  const ink = pen.measureText(inner.textContent ?? '');
  const line = top + ink.fontBoundingBoxAscent;
  const room = card.getBoundingClientRect();
  return (
    line - ink.actualBoundingBoxAscent < room.top + edge ||
    line + ink.actualBoundingBoxDescent > room.bottom - edge
  );
}

/** `lang` is the language of the text, when it is not the page's. */
export function FitText({
  text,
  max = 18,
  lang,
  lost = 0,
}: {
  text: string;
  max?: number;
  lang?: string;
  lost?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const inner = word.current;
    if (!el || !inner) return;
    // A range measures the text itself, in fractions of a pixel, however wide its box is.
    const range = document.createRange();
    range.selectNodeContents(inner);
    const card = el.parentElement ?? el;
    // Only a canvas tells how high and how low the letters themselves reach.
    const pen = document.createElement('canvas').getContext('2d');
    const fit = () => {
      inner.style.transform = 'none';
      inner.style.maxWidth = 'none';
      let size = max;
      el.style.fontSize = `${size}px`;
      const room = el.getBoundingClientRect().width;
      // The room the word had before a thicker border took `lost` of it.
      const had = room + lost;
      // That border is as much thicker at the top and bottom as at each side.
      const edge = EDGE_PX + lost / 2;
      let { width, top } = range.getBoundingClientRect();
      while (size > MIN_PX && (width * NARROW > had || tooTall(pen, inner, top, card, edge))) {
        size -= 1;
        el.style.fontSize = `${size}px`;
        ({ width, top } = range.getBoundingClientRect());
      }
      if (width <= room) return;
      // Too wide at this size: narrowed about its middle to fill the box. If that is still not
      // enough, the word is at 12 px, and its box is cut where the narrowed word ends.
      const cut = width * NARROWEST > had;
      const narrow = cut ? (NARROWEST * room) / had : room / width;
      inner.style.transform = `scaleX(${narrow})`;
      if (cut) inner.style.maxWidth = `${room / narrow}px`;
    };
    fit();
    // The card is watched, not the text: a fit changes the text's own height, and a watcher that
    // resizes what it watches makes the browser report a loop. The card's box does not depend on
    // the text, and it changes when the card's border does (a reveal) or the screen turns.
    const watch = new ResizeObserver(fit);
    watch.observe(card);
    // A card turning over has next to no width, so a fit made then is made again once it is flat.
    card.addEventListener('animationend', fit);
    return () => {
      watch.disconnect();
      card.removeEventListener('animationend', fit);
    };
  }, [text, max, lost]);

  return (
    // Full width of the card, so its box is the room there is. The word sits in the middle of
    // it, and a word wider than the box reaches past both sides alike until it is narrowed. Cut at
    // the sides only: in Hindi, Bengali and Telugu some marks reach above or below the line.
    <span className="flex w-full justify-center overflow-x-clip whitespace-nowrap" ref={ref}>
      <span
        className="block shrink-0 overflow-x-clip text-ellipsis"
        dir="auto"
        lang={lang}
        ref={word}
      >
        {text}
      </span>
    </span>
  );
}
