// SPDX-License-Identifier: AGPL-3.0-only
//
// The TV page, `/hintuition/tv` (D-25): the logo in the page's language (D-31), one big box for a
// room's code, which opens that room's Board screen, and a small language picker at the foot. A TV
// takes no seat and has no name. The box has the focus at once, so a TV shows its keyboard straight
// away.

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ROOM_CODE_PATTERN } from '@hintuition/shared';
import { LanguagePicker } from '../components/LanguagePicker.tsx';
import { Logo } from '../components/Logo.tsx';
import { keepScreenAwake } from '../net/awake.ts';
import { cleanCode } from '../net/link.ts';

export function TvPage({ onBoard }: { onBoard: (code: string) => void }) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  // The TV must not go black while the host makes a room (D-26).
  useEffect(() => keepScreenAwake(), []);

  function open(event: FormEvent) {
    event.preventDefault();
    if (!ROOM_CODE_PATTERN.test(code)) return setBad(true);
    onBoard(code);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 p-6">
      <h1 className="mt-auto">
        <Logo />
      </h1>
      <form className="flex flex-col gap-4" onSubmit={open}>
        <input
          aria-label={t('tv.code')}
          autoCapitalize="characters"
          autoComplete="off"
          autoFocus
          className="min-h-20 rounded-xl border-2 border-ink px-4 text-center text-5xl font-bold tracking-widest uppercase placeholder-shown:text-2xl placeholder-shown:font-normal placeholder-shown:tracking-normal placeholder-shown:normal-case"
          dir={code ? 'ltr' : undefined}
          enterKeyHint="go"
          onChange={(e) => {
            setBad(false);
            setCode(cleanCode(e.target.value));
          }}
          placeholder={t('tv.hint')}
          spellCheck={false}
          value={code}
        />
        {/* Orange text on white is below AA contrast, so the colour is the border only. */}
        {bad && (
          <p className="rounded-lg border-2 border-orange px-4 py-3 text-xl" role="alert">
            {t('home.badCode')}
          </p>
        )}
        <button
          className="min-h-20 rounded-xl bg-blue px-6 text-3xl font-semibold text-paper"
          type="submit"
        >
          {t('tv.open')}
        </button>
      </form>
      <footer className="mt-auto flex justify-center">
        <LanguagePicker />
      </footer>
    </main>
  );
}
