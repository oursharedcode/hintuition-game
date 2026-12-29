// SPDX-License-Identifier: AGPL-3.0-only
//
// Whether a page, or its width alone, is on its screen, for the end-to-end tests: each thing wrong
// comes back as one line.

import type { Page } from '@playwright/test';

/** What reaches past the sides of the screen, or makes the page scroll sideways (HN-UI-4). */
export const tooWide = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) found.push('the page scrolls sideways');
    for (const el of document.querySelectorAll('main *')) {
      if (el.closest('[data-testid=christmas]')) continue; // the snow drifts past the sides
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (box.left < -1 || box.right > innerWidth + 1)
        found.push(`${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 20)}"`);
    }
    return found;
  });

/**
 * What is wrong with how a page fits its screen: the page scrolls, a part of it reaches past
 * the screen, or a box cuts off or scrolls its contents. `mayScroll` names the one box that may
 * (HN-UI-4, D-26).
 */
export const misfits = (page: Page, mayScroll: string) =>
  page.evaluate((scroller) => {
    const found: string[] = [];
    const root = document.documentElement;
    if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth)
      found.push('page scrolls');
    for (const el of document.querySelectorAll('main *')) {
      if (el.closest(`[data-testid=${scroller}] > *`)) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const name = `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 20)}"`;
      if (
        box.left < -1 ||
        box.top < -1 ||
        box.right > innerWidth + 1 ||
        box.bottom > innerHeight + 1
      )
        found.push(`off the screen: ${name}`);
      const cuts = getComputedStyle(el).overflowY !== 'visible';
      if (
        cuts &&
        el.scrollHeight > el.clientHeight + 1 &&
        el.getAttribute('data-testid') !== scroller
      )
        found.push(`cut off or scrolling: ${name}`);
    }
    return found;
  }, mayScroll);

/**
 * Text that does not fit its own box, which `misfits` cannot see: a card's word cut with "…", or
 * with a mark above or below its letters cut off or outside the card, as in Hindi and Bengali
 * "broom"; a text wider than the box it is in; and a board taller than its place, whose last cards
 * would lie over the controls (HN-UI-4).
 */
export const cutText = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const pen = document.createElement('canvas').getContext('2d')!;
    const board = document.querySelector('[data-testid=card]')!.parentElement!;
    if (board.scrollHeight > board.clientHeight + 1)
      found.push(`the board is ${board.scrollHeight - board.clientHeight} px too tall`);
    for (const card of document.querySelectorAll('[data-testid=card]')) {
      const box = card.lastElementChild!;
      const word = box.firstElementChild as HTMLElement;
      const text = document.createRange();
      text.selectNodeContents(word);
      // How far the ink goes from the line the letters stand on, which no box of the page tells.
      pen.font = getComputedStyle(word).font;
      const ink = pen.measureText(word.textContent!);
      const line = text.getBoundingClientRect().top + ink.fontBoundingBoxAscent;
      if (word.scrollWidth > word.clientWidth + 1) found.push(`cut short: "${word.textContent}"`);
      for (const el of [word, box, card]) {
        if (el !== card && getComputedStyle(el).overflowY === 'visible') continue;
        const room = el.getBoundingClientRect();
        if (
          line - ink.actualBoundingBoxAscent < room.top - 1 ||
          line + ink.actualBoundingBoxDescent > room.bottom + 1
        )
          found.push(`cut at the top or bottom: "${word.textContent}"`);
      }
    }
    for (const el of document.querySelectorAll('main *')) {
      // An inline box has no width of its own; a card's word is checked above.
      if (el.clientWidth === 0 || el.closest('[data-testid=card]')) continue;
      if (el.scrollWidth > el.clientWidth + 1)
        found.push(
          `text wider than its box: ${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 30)}"`,
        );
    }
    return found;
  });

/**
 * What is wrong with the game on a phone turned sideways (T-5.6), beyond what `misfits` finds: the
 * board is not 4 across at full height, the rest is not beside it, a control is under 44 px
 * (HN-UI-5), or the history has less than a line. A refusal takes the history's place.
 */
export const notSideways = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const cards = [...document.querySelectorAll('[data-testid=card]')];
    const board = cards[0]!.parentElement!.getBoundingClientRect();
    const across = new Set(cards.map((card) => Math.round(card.getBoundingClientRect().left)));
    if (across.size !== 4) found.push(`the board is ${across.size} across`);
    if (Math.abs(board.height - innerHeight) > 1) found.push('the board is not at full height');
    const mirrored = document.documentElement.dir === 'rtl';
    for (const el of document.querySelectorAll('main button, main input, main [data-testid]')) {
      if (el.closest('[data-testid=card], [data-testid=christmas], .support-sheet')) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0) continue;
      const name = `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 20)}"`;
      if (mirrored ? box.right > board.left + 1 : box.left < board.right - 1)
        found.push(`not beside the board: ${name}`);
      if (el.matches('button, input') && (box.height < 43.9 || box.width < 43.9))
        found.push(`under 44 px: ${name}`);
    }
    const log = document.querySelector('[data-testid=phone-log]')!.getBoundingClientRect();
    if (log.height < 23.9 && !document.querySelector('main [role=alert]'))
      found.push(`the history is ${Math.round(log.height)} px high`);
    return found;
  });

/** Lists whose chosen line is longer than the list is wide, so that its end is cut (HN-UI-4). */
export const cutLists = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    for (const list of document.querySelectorAll('select')) {
      // The browser tells no one that it cut the line, so a copy with that line alone, as wide as
      // it wants to be, is measured beside it.
      const copy = list.cloneNode() as HTMLSelectElement;
      copy.append(list.selectedOptions[0]!.cloneNode(true));
      copy.style.cssText = 'position:absolute;width:max-content;max-width:none';
      list.after(copy);
      const over = copy.offsetWidth - list.offsetWidth;
      copy.remove();
      if (over > 0) found.push(`cut by ${over} px: "${list.selectedOptions[0]!.text}"`);
    }
    return found;
  });
