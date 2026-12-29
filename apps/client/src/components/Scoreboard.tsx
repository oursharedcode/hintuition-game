// SPDX-License-Identifier: AGPL-3.0-only
//
// What the Game screen and the Board screen both show above and below the board: the cards each
// team has left, whose turn it is (or who won), and the current hint (design §7.3, HN-UI-6),
// on a page tinted in the turn's team colour (D-21).

import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { langTag, TEAMS } from '@hintuition/shared';
import type { GameView, WordLang } from '@hintuition/shared';
import { cardsLeft, TEAM_MARK, tintOf } from '../net/game.ts';
import { useWordLang, WordLangContext } from './word-lang.ts';

export const TEAM_TEXT = { blue: 'text-blue', orange: 'text-orange' } as const;
const TEAM_TINT = { blue: 'bg-blue/10', orange: 'bg-orange/10' } as const;

/**
 * Each team's cards left, with its mark. A phone held upright shows the number alone: with the
 * word, the row ran past the edge in the longer languages (D-31). So does one turned sideways,
 * where the row is as wide as the column beside the board.
 */
export function CardsLeft({ game }: { game: GameView }) {
  const { t } = useTranslation();
  return TEAMS.map((team) => {
    const count = cardsLeft(game, team);
    return (
      <span
        aria-label={t(`game.leftLabel.${team}`, { count })}
        className="font-bold whitespace-nowrap"
        data-testid={`left-${team}`}
        key={team}
        role="status"
      >
        <span aria-hidden="true" className={TEAM_TEXT[team]}>
          {TEAM_MARK[team]}
        </span>{' '}
        <span className="sm:hidden side:inline">{count}</span>
        <span className="max-sm:hidden side:hidden">{t('game.left', { count })}</span>
      </span>
    );
  });
}

/** Whose turn it is and the phase, or the winner and how they won; `aside` goes on the right. */
export function TurnLine({
  game,
  aside,
  className = '',
}: {
  game: GameView;
  aside?: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  const lead = game.phase === 'over' && game.winner ? game.winner : game.turn;
  return (
    <p
      aria-live="polite"
      className={`flex flex-wrap items-baseline justify-between gap-x-2 rounded ${TEAM_TINT[lead]} ${className}`}
      data-phase={game.phase}
      data-testid="turn"
      data-turn={game.turn}
      data-winner={game.winner ?? undefined}
    >
      {/* Korean breaks between words, not inside one. */}
      <span className="font-bold uppercase [&:lang(ko)]:break-keep">
        <span aria-hidden="true" className={TEAM_TEXT[lead]}>
          {TEAM_MARK[lead]}
        </span>{' '}
        {game.phase === 'over'
          ? t(`game.won.${lead}.${game.endReason ?? 'all-found'}`)
          : `${t(`game.turn.${game.turn}`)} · ${t(`game.phase.${game.phase}`)}`}
      </span>
      {aside}
    </p>
  );
}

const PAGE_TINT = {
  blue: { 25: 'bg-blue/25', 50: 'bg-blue/50' },
  orange: { 25: 'bg-orange/25', 50: 'bg-orange/50' },
} as const;

/** The page behind a game, in the turn's team colour: lighter while hinting, stronger while
 * guessing, white once the game ends (D-21). `lang` is the language of the game's words. */
export function GuessTint({
  game,
  lang,
  children,
}: {
  game: GameView;
  lang: WordLang;
  children: ReactNode;
}) {
  const tint = tintOf(game);
  return (
    <div
      className={`transition-colors duration-700 ${tint ? PAGE_TINT[tint.team][tint.share] : 'bg-paper'}`}
      data-testid="page"
      data-tint={tint ? `${tint.team}/${tint.share}` : undefined}
    >
      <WordLangContext value={langTag(lang)}>{children}</WordLangContext>
    </div>
  );
}

/**
 * The hint the team is guessing on, while they guess. `wordRef` is where a new hint flies to,
 * and `waiting` keeps the word clear until it lands (D-21). `large` is for a Board screen, whose
 * text sizes are shares of the TV's screen (`.tv`).
 */
export function HintLine({
  game,
  large = false,
  wordRef,
  waiting = false,
}: {
  game: GameView;
  large?: boolean;
  wordRef?: Ref<HTMLSpanElement>;
  waiting?: boolean;
}) {
  const { t } = useTranslation();
  const lang = useWordLang();
  if (!game.hint || game.phase !== 'guess') return null;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2" data-testid="hint">
      <span>{t('game.hint')}:</span>
      <span
        className={`font-bold break-all ${large ? 'text-3xl' : 'text-lg'} ${waiting ? 'opacity-0' : ''}`}
        lang={lang}
        ref={wordRef}
      >
        {t('game.hintLine', { word: game.hint.word, count: game.hint.count })}
      </span>
      <span className={large ? 'text-base' : 'text-sm'}>
        ({t('game.guessesLeft', { count: game.revealsLeft })})
      </span>
    </p>
  );
}
