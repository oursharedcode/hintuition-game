// SPDX-License-Identifier: AGPL-3.0-only
//
// Practice with bots, on the host's Home (HN-ROOM-4): the bots' level, then Hinter or Guesser, which
// starts the game with a bot in each of the other three seats.

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BOT_LANGS, wordLangFor } from '@hintuition/shared';
import type { Practice } from '@hintuition/shared';
import { BotLevelPicker } from './BotLevelPicker.tsx';
import { BUTTON } from './styles.ts';

const ROLES = ['hinter', 'guesser'] as const;

interface Props {
  busy: boolean;
  onStart: (practice: Practice) => void;
  /** Why the last try failed. It is shown here, because the top of Home may be out of sight. */
  children?: ReactNode;
}

export function PracticePanel({ busy, onStart, children }: Props) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<Practice['level']>('normal');
  const panel = useRef<HTMLDivElement>(null);
  const question = useId();

  // On a phone the button can be at the foot of the screen, and what it opens below it. So can the
  // reason for a failed start, which makes the box taller.
  const failed = Boolean(children);
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: 'nearest' });
  }, [open, failed]);

  return (
    <section className="flex flex-col gap-2">
      <button
        aria-expanded={open}
        className={`${BUTTON} border border-ink/60`}
        onClick={() => setOpen(!open)}
        type="button"
      >
        {t('home.practice')}
      </button>
      {open && (
        <div
          className="flex scroll-mb-3 flex-col gap-3 rounded-lg border border-ink/30 p-3"
          data-testid="practice"
          ref={panel}
        >
          {!BOT_LANGS.includes(wordLangFor(i18n.language)) && <p>{t('home.practiceNote')}</p>}
          <BotLevelPicker onChange={setLevel} value={level} />
          <div aria-labelledby={question} className="flex flex-col gap-2" role="group">
            <p id={question}>{t('home.practiceAs')}</p>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((role) => (
                <button
                  className={`${BUTTON} bg-blue text-paper`}
                  disabled={busy}
                  key={role}
                  onClick={() => onStart({ role, level })}
                  type="button"
                >
                  {t(`home.practiceRole.${role}`)}
                </button>
              ))}
            </div>
          </div>
          {children}
        </div>
      )}
    </section>
  );
}
