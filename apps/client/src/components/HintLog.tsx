// SPDX-License-Identifier: AGPL-3.0-only
//
// The history of the game: every hint so far, newest first, with the cards it revealed in the
// order they were guessed. A side column on a wide screen and on a Board screen; a strip under
// the board on a phone (design §7.3, D-26).

import { useTranslation } from 'react-i18next';
import type { GameView } from '@hintuition/shared';
import { listOf } from '../i18n/index.ts';
import { logCards, TEAM_MARK } from '../net/game.ts';
import { useWordLang } from './word-lang.ts';

const TEAM_TEXT = { blue: 'text-blue', orange: 'text-orange' } as const;

/**
 * `compact` is for the phone's strip: a hint and its cards run on as one paragraph, so three
 * lines show the last turn or two. `large` is for a Board screen, read from across the room.
 */
export function HintLog({
  game,
  compact = false,
  large = false,
}: {
  game: GameView;
  compact?: boolean;
  large?: boolean;
}) {
  const { t } = useTranslation();
  const lang = useWordLang();
  if (game.log.length === 0) return <p>{t('game.noHints')}</p>;
  const cardText = large ? 'text-base' : 'text-sm';

  return (
    <ol className={`flex flex-col ${compact ? 'gap-0.5' : 'gap-2'}`} data-testid="hint-log">
      {game.log
        .map((entry, i) => ({ entry, i }))
        .reverse()
        .map(({ entry, i }) => {
          const cards = logCards(game, entry);
          return (
            <li className={compact ? 'break-words' : 'flex flex-col break-words'} key={i}>
              <span className="font-bold" lang={lang}>
                <span aria-hidden="true" className={TEAM_TEXT[entry.team]}>
                  {TEAM_MARK[entry.team]}{' '}
                </span>
                {t('game.hintLine', { word: entry.word, count: entry.count })}
              </span>
              {cards.revealed.length > 0 && (
                <span className={cardText} lang={lang}>
                  {compact && ': '}
                  {listOf(cards.revealed)}
                </span>
              )}
              {cards.intended.length > 0 && (
                <span className={cardText}>
                  {compact && ' · '}
                  {t('game.aimedAt', { cards: listOf(cards.intended) })}
                </span>
              )}
            </li>
          );
        })}
    </ol>
  );
}
