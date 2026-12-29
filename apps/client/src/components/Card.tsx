// SPDX-License-Identifier: AGPL-3.0-only
//
// One word card (design §7.2). Its kind shows as fill or border and as a mark, never as colour
// alone (HN-UI-3). Teammates' picks show as dots with their initials (HN-UI-7).

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CardKind, Team } from '@hintuition/shared';
import { listOf } from '../i18n/index.ts';
import { cardLook } from '../net/game.ts';
import { FitText } from './FitText.tsx';
import { useWordLang } from './word-lang.ts';

interface Props {
  word: string;
  /** The kind, or null when this viewer does not know it. */
  kind: CardKind | null;
  revealed: boolean;
  /** The game ended with this card still hidden. */
  missed: boolean;
  /** Who has picked this card: initials for the dots, names for screen readers. */
  picks: { initial: string; name: string }[];
  /** This player's own pick, ringed in their team's colour. */
  mine: Team | null;
  /** A refused hint clashes with this card. */
  clash: boolean;
  onTap?: () => void;
  /** On a Hinter's own screen: borders twice as thick, and the hidden trap filled with ink (D-33). */
  hinter?: boolean;
  /** Bigger marks, for a Board screen across the room. */
  large?: boolean;
  /** The largest the word is drawn, in px; a Board screen gives its own, scaled to the TV. */
  wordPx?: number;
}

/** The largest a word is drawn on a phone: the first 18 px plus a fifth (D-26). */
const PHONE_WORD_PX = 22;

const RING: Record<Team, string> = { blue: 'ring-4 ring-blue', orange: 'ring-4 ring-orange' };

export function Card({
  word,
  kind,
  revealed,
  missed,
  picks,
  mine,
  clash,
  onTap,
  hinter = false,
  large = false,
  wordPx = PHONE_WORD_PX,
}: Props) {
  const { t } = useTranslation();
  const lang = useWordLang();
  // Only a card revealed while on screen turns over; one revealed before stays still.
  const [wasRevealed] = useState(revealed);
  const look = cardLook(kind, revealed, hinter);
  const turned =
    revealed && !wasRevealed ? 'motion-safe:animate-flip motion-reduce:animate-fade' : '';
  const ring = mine ? RING[mine] : '';
  const outline = clash ? 'outline-4 outline-dashed outline-offset-2 outline-ink' : '';

  const named = kind ? t(`game.card.${kind}`, { word }) : word;
  const known = missed ? t('game.card.notFound', { label: named }) : named;
  const label =
    picks.length > 0
      ? t('game.card.picked', { label: known, names: listOf(picks.map((p) => p.name)) })
      : known;

  return (
    <button
      aria-label={label}
      aria-pressed={onTap ? mine !== null : undefined}
      className={`relative flex min-h-11 min-w-0 items-center justify-center rounded-lg font-semibold ${large ? 'px-1' : 'px-0.5'} ${look.box} ${ring} ${outline} ${turned} ${onTap ? 'cursor-pointer' : 'cursor-default'}`}
      data-kind={kind ?? undefined}
      data-revealed={revealed}
      data-testid="card"
      disabled={!onTap}
      onClick={onTap}
      type="button"
    >
      {look.mark && (
        <span
          aria-hidden="true"
          className={`absolute end-1 top-0.5 leading-none ${large ? 'text-lg' : 'text-xs'} ${look.markColor}`}
        >
          {look.mark}
        </span>
      )}
      {picks.length > 0 && (
        <span aria-hidden="true" className="absolute start-0.5 top-0.5 flex gap-0.5">
          {picks.slice(0, 3).map((p, i) => (
            <span
              className="flex size-4 items-center justify-center rounded-full bg-ink text-[10px] leading-none text-paper"
              key={i}
            >
              {p.initial}
            </span>
          ))}
        </span>
      )}
      <FitText lang={lang} lost={look.lost} max={wordPx} text={word} />
    </button>
  );
}
