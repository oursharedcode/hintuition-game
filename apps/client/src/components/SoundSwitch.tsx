// SPDX-License-Identifier: AGPL-3.0-only
//
// The sound on/off button itself (D-29, D-52), the file SoundButton.tsx fetches only on a screen
// that may sound (HN-NFR-1). The choice is kept on the device, and off also stops a sound that is
// playing (net/christmasSound.ts).

import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { isMuted, setMuted, subscribeMuted } from '../net/christmasSound.ts';

/** Sound on or off for this device: a speaker, crossed out when off. */
export default function SoundSwitch() {
  const { t } = useTranslation();
  const off = useSyncExternalStore(subscribeMuted, isMuted);
  return (
    <button
      aria-label={t('room.sound')}
      aria-pressed={!off}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ink/60"
      data-testid="sound"
      onClick={() => setMuted(!off)}
      title={t('room.sound')}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {off ? (
          <path d="M16 9l5 6M21 9l-5 6" />
        ) : (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        )}
      </svg>
    </button>
  );
}
