// SPDX-License-Identifier: AGPL-3.0-only
//
// The interface language picker, at the top left of the host's Home (D-31) and at the foot of the TV
// page (D-25). The choice is remembered on the device.

import { useTranslation } from 'react-i18next';
import { setLanguage } from '../i18n/index.ts';
import { LANGUAGES, saveLanguageChoice } from '../i18n/languages.ts';

export function LanguagePicker({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation();

  return (
    <select
      aria-label={t('home.language')}
      className={`min-h-11 rounded-lg border border-ink/60 bg-paper px-3 ${className}`}
      onChange={(e) => {
        saveLanguageChoice(e.target.value);
        void setLanguage(e.target.value);
      }}
      value={i18n.language}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.name}
        </option>
      ))}
    </select>
  );
}
