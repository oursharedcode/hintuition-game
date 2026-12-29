// SPDX-License-Identifier: AGPL-3.0-only
//
// The turn timer as a shrinking bar in the team's colour (HN-PLAY-8). It reads the phone's own
// clock; the server alone decides when the turn passes. Its track is white: on a page tinted in
// the same colour (D-21) a grey track would leave the bar too faint.

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameView, RoomView } from '@hintuition/shared';
import { timerShare } from '../net/game.ts';

export function TimerBar({ game, settings }: { game: GameView; settings: RoomView['settings'] }) {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => Date.now());
  const running = game.timerEndsAt !== undefined && game.phase !== 'over';

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [running]);

  const share = timerShare(game, settings, now);
  if (share === null) return null;
  const seconds = Math.max(0, Math.ceil(((game.timerEndsAt ?? now) - now) / 1000));
  const fill = game.turn === 'blue' ? 'bg-blue' : 'bg-orange';

  return (
    <div
      aria-label={t('game.timer', { seconds })}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(share * 100)}
      className="h-1.5 w-full bg-paper"
      data-testid="timer"
      role="progressbar"
    >
      <div
        className={`h-full ${fill} transition-[width] duration-200 ease-linear motion-reduce:transition-none`}
        style={{ width: `${share * 100}%` }}
      />
    </div>
  );
}
