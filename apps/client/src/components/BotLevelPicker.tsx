// SPDX-License-Identifier: AGPL-3.0-only
//
// How well the bots play: one level for all the bots of a room. It is in the Lobby's settings, and
// with Practice on Home.

import { useTranslation } from 'react-i18next';
import type { Practice } from '@hintuition/shared';
import { FIELD } from './styles.ts';

type Level = Practice['level'];
const LEVELS: readonly Level[] = ['easy', 'normal', 'hard'];

interface Props {
  value: Level;
  onChange: (level: Level) => void;
}

export function BotLevelPicker({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <label className="flex items-center justify-between gap-3">
      <span>{t('lobby.botLevel')}</span>
      <select
        className={`${FIELD} min-w-0`}
        onChange={(e) => onChange(e.target.value as Level)}
        value={value}
      >
        {LEVELS.map((level) => (
          <option key={level} value={level}>
            {t(`lobby.botLevels.${level}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
