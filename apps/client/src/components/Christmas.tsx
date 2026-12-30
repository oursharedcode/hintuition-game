// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-29, HN-SND-2), while the host's setting is on: the snow, Santa and the
// reindeer, and their sounds. All of it is one file, ChristmasDressing.tsx, fetched only then, so
// a room without it never loads any of it (HN-NFR-1). The sound on/off button is SoundButton.tsx.

import { lazy, Suspense } from 'react';
import type { GameView } from '@hintuition/shared';

const Dressing = lazy(() => import('./ChristmasDressing.tsx'));

/** The snow over the screen, and in a game Santa, the reindeer and the sounds of each reveal. */
export function Christmas({ on, game }: { on: boolean | undefined; game?: GameView | undefined }) {
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <Dressing game={game} />
    </Suspense>
  );
}
