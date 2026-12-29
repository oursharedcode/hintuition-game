// SPDX-License-Identifier: AGPL-3.0-only
//
// The limits on opening a room by its code, as a player or a Board screen (D-47, HN-NET-4).

/** Openings allowed per home network in a minute: a full room behind one address can reconnect. */
export const OPENINGS_PER_MINUTE = 60;
/** Codes of no room allowed per home network in a minute: for slips, not for finding a room. */
export const WRONG_CODES_PER_MINUTE = 10;

/**
 * What the limits count an address by: IPv4 whole, IPv6 by its first half, the home network. A
 * device picks the other half itself and may change it at will.
 */
export function networkOf(address: string): string {
  if (!address.includes(':') || address.includes('.')) return address;
  const [left = [], right = []] = address
    .split('::')
    .map((part) => part.split(':').filter((group) => group !== ''));
  // `::` stands for as many zeros as are missing from the eight groups.
  while (left.length + right.length < 8) left.push('0');
  return [...left, ...right].slice(0, 4).join(':');
}
