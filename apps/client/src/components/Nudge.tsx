// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hinter's nudge (D-52, HN-SND-3), on a screen whose interface is Russian: a picture that
// passes over the screen and says a line when a Hinter has thought for 30 s. All of it is one
// file, NudgeShow.tsx, fetched only on such a screen once a game is on, so no other screen ever
// loads any of it (HN-NFR-1).

import { lazy, Suspense, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameView } from '@hintuition/shared';
import { NUDGE_LANG } from '../net/nudgeLang.ts';

const Show = lazy(() => import('./NudgeShow.tsx'));

/**
 * `floor` is what the picture stands on, so that it never covers it: on a phone, the controls of
 * what the player does now. Without it the picture passes along the foot of the screen.
 */
export function Nudge({
  game,
  floor,
}: {
  game: GameView;
  floor?: RefObject<HTMLElement | null> | undefined;
}) {
  const { i18n } = useTranslation();
  if (i18n.language !== NUDGE_LANG) return null;
  return (
    <Suspense fallback={null}>
      <Show floor={floor} game={game} />
    </Suspense>
  );
}
