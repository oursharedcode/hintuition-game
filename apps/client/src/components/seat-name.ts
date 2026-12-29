// SPDX-License-Identifier: AGPL-3.0-only
//
// What a seat is called on a phone and on a Board screen: a person's own name, or for a bot its
// level, in the language of whoever reads it. The server names bots in English. A seat that a bot
// plays for someone who is away keeps that person's name (HN-ROOM-6).

import { useTranslation } from 'react-i18next';
import type { RoomView, Seat } from '@hintuition/shared';

export function useSeatName({ settings }: RoomView): (seat: Seat) => string {
  const { t } = useTranslation();
  return (seat) => {
    if (seat.kind === 'bot') {
      return t('lobby.bot', { level: t(`lobby.botLevels.${settings.botLevel}`) });
    }
    if (seat.byBot) return t('room.botFor', { name: seat.name });
    return seat.connected ? seat.name : t('room.away', { name: seat.name });
  };
}

/** Whether nobody plays the seat now: its player is offline, and no bot has it for them. */
export const isIdle = (seat: Seat): boolean => !seat.connected && !seat.byBot;
