// SPDX-License-Identifier: AGPL-3.0-only
//
// The host's controls for one player: move them to a seat, or remove them (HN-ROOM-7).

import { useTranslation } from 'react-i18next';
import { TEAMS } from '@hintuition/shared';
import type { ClientMessage, Role, Seat } from '@hintuition/shared';
import { canSit } from '../net/lobby.ts';
import { BUTTON, FIELD } from './styles.ts';

const ROLES: readonly Role[] = ['hinter', 'guesser'];

interface Props {
  playerId: string;
  name: string;
  seats: readonly Seat[];
  send: (message: ClientMessage) => void;
}

export function PlayerControls({ playerId, name, seats, send }: Props) {
  const { t } = useTranslation();
  const targets = TEAMS.flatMap((team) => ROLES.map((role) => ({ team, role })));

  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label={t('lobby.movePlayer', { name })}
        className={`${FIELD} w-full`}
        onChange={(e) => {
          const target = targets[Number(e.target.value)];
          if (target) send({ t: 'move', playerId, ...target });
        }}
        value=""
      >
        <option value="">{t('lobby.move')}</option>
        {targets.map(({ team, role }, i) => (
          <option disabled={!canSit(seats, playerId, team, role)} key={`${team}-${role}`} value={i}>
            {t(`lobby.target.${team}.${role}`)}
          </option>
        ))}
      </select>
      <button
        aria-label={t('lobby.removePlayer', { name })}
        className={`${BUTTON} border border-ink/60`}
        onClick={() => send({ t: 'kick', playerId })}
        type="button"
      >
        {t('lobby.remove')}
      </button>
    </div>
  );
}
