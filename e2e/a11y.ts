// SPDX-License-Identifier: AGPL-3.0-only
//
// The accessibility audit each screen gets in the end-to-end tests (HN-UI-5): axe-core's
// WCAG 2.2 A and AA rules, contrast included, plus the 44 px touch-target rule that is
// stricter than WCAG's 24 px. Each problem comes back as one line, so a test collects them all
// and fails once, at the end, with the full list.

import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Controls smaller than 44 px either way; links inside running text are exempt, as in WCAG. */
const smallTargets = (page: Page) =>
  page.locator('button, a[href], input, select, textarea').evaluateAll((controls) =>
    controls.flatMap((el) => {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || getComputedStyle(el).display === 'inline') return [];
      if (box.width >= 44 && box.height >= 44) return [];
      const label = (el.getAttribute('aria-label') ?? el.textContent ?? el.tagName).trim();
      return [`"${label.slice(0, 30)}" is ${Math.round(box.width)}×${Math.round(box.height)}`];
    }),
  );

export async function audit(page: Page, where: string): Promise<string[]> {
  // axe skips disabled controls, but a card that cannot be tapped is still read, so its words
  // must meet contrast too: the audit sees every card as enabled, then puts them back.
  await page.evaluate(() =>
    document.querySelectorAll('[data-testid=card][disabled]').forEach((card) => {
      card.removeAttribute('disabled');
      card.setAttribute('data-locked', '');
    }),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  await page.evaluate(() =>
    document.querySelectorAll('[data-locked]').forEach((card) => {
      card.setAttribute('disabled', '');
      card.removeAttribute('data-locked');
    }),
  );
  const found = violations.flatMap((v) =>
    v.nodes.map((node) => `${where}: ${v.id} at ${node.target.join(' ')}`),
  );
  for (const small of await smallTargets(page)) found.push(`${where}: target ${small}`);
  return found;
}
