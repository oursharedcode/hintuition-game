// SPDX-License-Identifier: AGPL-3.0-only
//
// The display name (HN-ROOM-5): typed once on Home and remembered for Create and Join.

import { createRoomRequest, NAME_MAX } from '@hintuition/shared';
import { browserStore, type KeyValueStore } from './session.ts';

const KEY = 'hintuition.name';

/** Keeps a name being typed within the limit, counting code points as the server does. */
export const clipName = (value: string): string => [...value].slice(0, NAME_MAX).join('');

/** The name as the server will take it, or null when it would be refused. */
export function validName(value: string): string | null {
  const parsed = createRoomRequest.shape.name.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function loadName(store: KeyValueStore | null = browserStore()): string {
  try {
    return validName(store?.getItem(KEY) ?? '') ?? '';
  } catch {
    return '';
  }
}

export function saveName(name: string, store: KeyValueStore | null = browserStore()): void {
  try {
    store?.setItem(KEY, name);
  } catch {
    // Blocked or full storage: the name is typed again next time.
  }
}
