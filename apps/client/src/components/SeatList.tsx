// SPDX-License-Identifier: AGPL-3.0-only
//
// The names on a Board screen (D-26): who the host is, and each team's Hinter and Guessers. The
// lobby and the game both show it. It is read-only: seats are taken on the phones.

import { useTranslation } from 'react-i18next';
import { TEAMS } from '@hintuition/shared';
import type { RoomView, Team } from '@hintuition/shared';
import { seatsAt } from '../net/lobby.ts';
import { TEAM_MARK } from '../net/game.ts';
import { isIdle, useSeatName } from './seat-name.ts';

const LOOK: Record<Team, { border: string; markColor: string }> = {
  blue: { border: 'border-blue', markColor: 'text-blue' },
  orange: { border: 'border-orange', markColor: 'text-orange' },
};
const ROLES = ['hinter', 'guesser'] as const;

export function SeatList({ room }: { room: RoomView }) {
  const { t } = useTranslation();
  const seatName = useSeatName(room);
  const host = room.players.find((p) => p.playerId === room.hostPlayerId);

  return (
    <div className="flex flex-col gap-2">
      {host && (
        <p className="break-words" data-testid="host">
          {t('board.host', { name: host.name })}
        </p>
      )}
      <div className="grid grid-cols-2 items-start gap-2">
        {TEAMS.map((team) => (
          <section
            aria-label={t(`lobby.team.${team}`)}
            className={`flex min-w-0 flex-col gap-1 rounded-lg border-2 bg-paper p-2 ${LOOK[team].border}`}
            data-testid={`team-${team}`}
            key={team}
          >
            <h2 className="font-bold">
              <span aria-hidden="true" className={LOOK[team].markColor}>
                {TEAM_MARK[team]}
              </span>{' '}
              {t(`lobby.team.${team}`)}
            </h2>
            {ROLES.map((role) => {
              const seats = seatsAt(room.seats, team, role);
              return (
                <div key={role}>
                  <h3 className="text-sm font-semibold">{t(`lobby.role.${role}`)}</h3>
                  {seats.length === 0 && <p aria-hidden="true">—</p>}
                  <ul>
                    {seats.map((seat) => (
                      <li
                        className={`break-words ${isIdle(seat) ? 'opacity-70' : ''}`}
                        key={seat.id}
                      >
                        {seatName(seat)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
