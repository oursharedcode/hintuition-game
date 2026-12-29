// SPDX-License-Identifier: AGPL-3.0-only
//
// The language of the room's words (HN-I18N-2). The host's is at the top left of the Lobby;
// everyone else reads it among the settings.

import { useTranslation } from 'react-i18next';
import { settingsPatch } from '@hintuition/shared';
import type { ClientMessage } from '@hintuition/shared';
import { WORD_LANGUAGES } from '../i18n/languages.ts';

interface Props {
  value: string;
  send: (message: ClientMessage) => void;
  className: string;
  disabled?: boolean;
}

export function WordLangPicker({ value, send, className, disabled }: Props) {
  const { t } = useTranslation();

  return (
    <select
      aria-label={t('lobby.wordLang')}
      className={className}
      disabled={disabled}
      onChange={(e) => {
        const checked = settingsPatch.safeParse({ lang: e.target.value });
        if (checked.success) send({ t: 'settings', settings: checked.data });
      }}
      value={value}
    >
      {WORD_LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.reviewed ? l.name : `${l.name} (${t('lobby.beta')})`}
        </option>
      ))}
    </select>
  );
}
