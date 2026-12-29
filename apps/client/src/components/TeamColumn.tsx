// SPDX-License-Identifier: AGPL-3.0-only
//
// One team's seats in the Lobby. The team is told apart by its name and shape (▲ or ■) as well
// as colour. The host can put a bot in an empty seat (HN-ROOM-2). A Board screen shows the same
// names with `SeatList`.

import { useTranslation } from 'react-i18next';
import type { ClientMessage, Role, RoomView, Team } from '@hintuition/shared';
import { canAddBot, canSit, seatsAt } from '../net/lobby.ts';
import { PlayerControls } from './PlayerControls.tsx';
import { isIdle, useSeatName } from './seat-name.ts';
import { BUTTON } from './styles.ts';

const LOOK: Record<Team, { border: string; mark: string; markColor: string }> = {
  blue: { border: 'border-blue', mark: '▲', markColor: 'text-blue' },
  orange: { border: 'border-orange', mark: '■', markColor: 'text-orange' },
};

interface Props {
  team: Team;
  room: RoomView;
  playerId: string;
  send: (message: ClientMessage) => void;
}

export function TeamColumn({ team, room, playerId, send }: Props) {
  const { t } = useTranslation();
  const seatName = useSeatName(room);
  const look = LOOK[team];
  const isHost = room.hostPlayerId === playerId;

  function section(role: Role) {
    const taken = seatsAt(room.seats, team, role);
    const open = canSit(room.seats, playerId, team, role);
    // Every bot has the same name, so its buttons are told apart by the seat. A button's name starts
    // with the visible words, as speech input expects (WCAG 2.5.3).
    const seatOnly = <span className="sr-only">, {t(`lobby.target.${team}.${role}`)}</span>;
    return (
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">{t(`lobby.role.${role}`)}</h3>
        {taken.map((seat) => {
          const mine = seat.playerId === playerId;
          return (
            <div className="flex flex-col gap-1" key={seat.id}>
              <p className={`break-words ${isIdle(seat) ? 'opacity-70' : ''}`}>
                <bdi>{seatName(seat)}</bdi>
                {mine && <span className="font-semibold"> {t('lobby.you')}</span>}
              </p>
              {mine && (
                <button
                  className={`${BUTTON} border border-ink/60`}
                  onClick={() => send({ t: 'leaveSeat' })}
                  type="button"
                >
                  {t('lobby.leaveSeat')}
                </button>
              )}
              {!mine && isHost && seat.playerId && (
                <PlayerControls
                  name={seat.name}
                  playerId={seat.playerId}
                  seats={room.seats}
                  send={send}
                />
              )}
              {isHost && seat.kind === 'bot' && (
                <button
                  className={`${BUTTON} border border-ink/60`}
                  onClick={() => send({ t: 'removeBot', seatId: seat.id })}
                  type="button"
                >
                  {t('lobby.remove')}
                  {seatOnly}
                </button>
              )}
            </div>
          );
        })}
        {open && (
          <button
            className={`${BUTTON} border-2 border-dashed ${look.border}`}
            onClick={() => send({ t: 'seat', team, role })}
            type="button"
          >
            {t('lobby.takeSeat')}
            <span className="sr-only">, {t(`lobby.sit.${team}.${role}`)}</span>
          </button>
        )}
        {isHost && canAddBot(room.seats, room.settings.lang, team, role) && (
          <button
            className={`${BUTTON} border border-ink/60`}
            onClick={() => send({ t: 'addBot', team, role })}
            type="button"
          >
            {t('lobby.addBot')}
            {seatOnly}
          </button>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label={t(`lobby.team.${team}`)}
      className={`flex min-w-0 flex-col gap-3 rounded-lg border-2 p-2 ${look.border}`}
      data-testid={`team-${team}`}
    >
      <h2 className="font-bold">
        {/* Large and bold, so orange's 3.6:1 is enough (WCAG large text). */}
        <span aria-hidden="true" className={`text-xl leading-none ${look.markColor}`}>
          {look.mark}
        </span>{' '}
        {t(`lobby.team.${team}`)}
      </h2>
      {section('hinter')}
      {section('guesser')}
    </section>
  );
}
