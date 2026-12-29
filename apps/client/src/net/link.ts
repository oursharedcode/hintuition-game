// SPDX-License-Identifier: AGPL-3.0-only
//
// The join link is `/hintuition/?room=CODE` (HN-ROOM-1). The same query keeps a player in their
// room across a refresh. A Board screen's link adds `&view=board` (HN-UI-6, D-7).

import { ROOM_CODE_LENGTH } from '@hintuition/shared';

/** A typed or linked code: letters only, upper case, at most one code long. */
export const cleanCode = (value: string): string =>
  value
    .replace(/[^a-z]/gi, '')
    .toUpperCase()
    .slice(0, ROOM_CODE_LENGTH);

export const roomFromSearch = (search: string): string =>
  cleanCode(new URLSearchParams(search).get('room') ?? '');

/** The host's interface language from a join link, `&lang=xx`; empty when there is none. */
export const langFromSearch = (search: string): string =>
  new URLSearchParams(search).get('lang')?.trim().toLowerCase() ?? '';

/** Whether the address asks for the Board screen rather than a player's view. */
export const boardFromSearch = (search: string): boolean =>
  new URLSearchParams(search).get('view') === 'board';

/**
 * Whether this is the TV page, `/hintuition/tv` (D-25), also with the slash or `index.html` a
 * static host adds. `base` is the app's path, with its slashes: `/hintuition/`.
 */
export const isTvPage = (pathname: string, base: string): boolean =>
  pathname.replace(/\/(index\.html)?$/, '') === `${base}tv`;

/**
 * Puts the room in the address bar, as a player's or a Board screen's, or takes it out, without
 * adding a history entry. The room's language goes out with it, so that it does not come before
 * the one picked on this device.
 */
export function showRoomInAddress(code: string | null, board = false): void {
  const url = new URL(window.location.href);
  if (code) url.searchParams.set('room', code);
  else {
    url.searchParams.delete('room');
    url.searchParams.delete('lang');
  }
  if (code && board) url.searchParams.set('view', 'board');
  else url.searchParams.delete('view');
  window.history.replaceState(null, '', url);
}

/** Puts the language a guest's interface follows in the address bar, so a refresh opens in it. */
export function showLanguageInAddress(lang: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState(null, '', url);
}
