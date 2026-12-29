// SPDX-License-Identifier: AGPL-3.0-only

import { ROOM_CODE_LENGTH, ROOM_CODE_LETTERS } from '@hintuition/shared';

const secureByte = (): number => crypto.getRandomValues(new Uint8Array(1))[0]!;

/** A random room code. Bytes past the last full alphabet are redrawn, so no letter is favoured. */
export function randomRoomCode(randomByte: () => number = secureByte): string {
  const count = ROOM_CODE_LETTERS.length;
  const limit = 256 - (256 % count);
  let code = '';
  while (code.length < ROOM_CODE_LENGTH) {
    const byte = randomByte();
    if (byte < limit) code += ROOM_CODE_LETTERS[byte % count];
  }
  return code;
}
