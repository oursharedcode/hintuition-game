// SPDX-License-Identifier: AGPL-3.0-only
//
// The sound on/off button of a room's screens, beside the Support button. It is there wherever
// the game may sound: while the host's Christmas setting is on (D-29), and on a screen whose
// interface is Russian, which has the Hinter's nudge (D-52). The button itself is a file of its
// own, SoundSwitch.tsx, fetched only then (HN-NFR-1).

import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { NUDGE_LANG } from '../net/nudgeLang.ts';

const Switch = lazy(() => import('./SoundSwitch.tsx'));

export function SoundButton({ christmas }: { christmas: boolean | undefined }) {
  const { i18n } = useTranslation();
  if (!christmas && i18n.language !== NUDGE_LANG) return null;
  return (
    <Suspense fallback={null}>
      <Switch />
    </Suspense>
  );
}
