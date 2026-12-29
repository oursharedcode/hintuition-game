// SPDX-License-Identifier: AGPL-3.0-only
//
// The stats page, `/hintuition/stats/` (D-34): how often the game is opened and how far a visit
// gets, for whoever has its password (D-39). It is a page of its own beside the game, so it
// shares no code with it: a module they shared would become one more file for the game's first
// load (HN-NFR-1).

import './stats.css';
import { isSummary } from './data.ts';
import { periodText, renderStats } from './view.ts';

/** The room server's address, worked out as in net/api.ts. */
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:5231').replace(/\/+$/, '');
const USUAL_DAYS = 30;

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`The stats page has no #${id}.`);
  return element;
}

const line = byId('stats-status');
const root = byId('stats-root');
const lock = byId('stats-lock');
const field = byId('stats-password') as HTMLInputElement;
const periodBox = byId('stats-periods');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('button[data-days]')];
const periods = buttons.map((button) => Number(button.dataset.days));

/**
 * The password as it was typed. It lives in this variable while the tab stays open and nowhere
 * else: the page stores nothing, and a browser's own password manager may keep it (D-39).
 */
let password = '';
/** The period on show, or the one to show once the password is right. */
let chosen = USUAL_DAYS;

/**
 * The summary of the last `days` days; `'shut'` when the server refuses the password; null when
 * it cannot be had for whatever other reason.
 */
async function fetchSummary(days: number) {
  try {
    const answer = await fetch(`${API_URL}/stats/summary?days=${days}`, {
      method: 'POST',
      // The password goes as plain text, so the browser needs no permission request first.
      body: password,
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    if (answer.status === 401) return 'shut';
    const summary: unknown = answer.ok ? await answer.json() : null;
    return isSummary(summary) ? summary : null;
  } catch {
    return null;
  }
}

/** Puts the password form where the numbers were, and forgets the password that failed. */
function ask(why: string): void {
  password = '';
  root.replaceChildren();
  periodBox.hidden = true;
  lock.hidden = false;
  line.textContent = why;
  field.focus();
  field.select();
}

/** Counts the loads, so that an answer to an earlier choice never replaces a later one. */
let latest = 0;

async function load(days: number): Promise<void> {
  const ticket = ++latest;
  chosen = days;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(periods[i] === days)));
  if (!password) {
    ask('Type the password to see the counts.');
    return;
  }
  line.textContent = 'Loading…';
  root.setAttribute('aria-busy', 'true');
  const summary = await fetchSummary(days);
  if (ticket !== latest) return;
  root.removeAttribute('aria-busy');
  if (summary === 'shut') {
    ask('That password is not right.');
    return;
  }
  lock.hidden = true;
  periodBox.hidden = false;
  root.replaceChildren(...(summary ? renderStats(summary) : []));
  line.textContent = summary
    ? periodText(summary)
    : 'The counts could not be loaded. Try again in a minute.';
}

lock.addEventListener('submit', (event) => {
  event.preventDefault();
  password = field.value;
  void load(chosen);
});

buttons.forEach((button, i) =>
  button.addEventListener('click', () => {
    const days = periods[i] ?? USUAL_DAYS;
    // The address keeps the choice, so a reload or a shared link shows the same days.
    history.replaceState(null, '', days === USUAL_DAYS ? location.pathname : `?days=${days}`);
    void load(days);
  }),
);

const asked = Number(new URLSearchParams(location.search).get('days'));
void load(periods.includes(asked) ? asked : USUAL_DAYS);
