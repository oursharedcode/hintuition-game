// SPDX-License-Identifier: AGPL-3.0-only
//
// Christmas 2026 (D-29, HN-SND-2), while the host's setting is on: the snow, Santa and the
// reindeer, the sounds and the sound button. All of it is one file, ChristmasDressing.tsx, fetched
// only then, so a room without it never loads any of it (HN-NFR-1).

import { lazy, Suspense } from 'react';
import type { GameView } from '@hintuition/shared';

const Dressing = lazy(() => import('./ChristmasDressing.tsx'));
const Sound = lazy(() =>
  import('./ChristmasDressing.tsx').then((m) => ({ default: m.SoundButton })),
);

/** The snow over the screen, and in a game Santa, the reindeer and the sounds of each reveal. */
export function Christmas({ on, game }: { on: boolean | undefined; game?: GameView | undefined }) {
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <Dressing game={game} />
    </Suspense>
  );
}

/** The sound on/off button, beside the Support button of each screen of the room. */
export function SoundButton({ on }: { on: boolean | undefined }) {
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <Sound />
    </Suspense>
  );
}
