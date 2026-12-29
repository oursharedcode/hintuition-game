// SPDX-License-Identifier: AGPL-3.0-only
//
// Home (HN-UI-1, D-19, D-20) comes in two kinds. The host's: the interface language at the top left
// (D-31), create a room, the steps for opening a TV (D-25), Practice with bots, How to play and
// Credits. An invited player's, from a join link: the name, the code and Join, then How to play.

import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ROOM_CODE_PATTERN } from '@hintuition/shared';
import type { Practice } from '@hintuition/shared';
import { HowToPlay } from '../components/HowToPlay.tsx';
import { LanguagePicker } from '../components/LanguagePicker.tsx';
import { Logo } from '../components/Logo.tsx';
import { PracticePanel } from '../components/PracticePanel.tsx';
import { SupportAuthor } from '../components/SupportAuthor.tsx';
import { TvSteps } from '../components/TvSteps.tsx';
import { ApiError, createRoom } from '../net/api.ts';
import { cleanCode } from '../net/link.ts';
import { clipName, validName } from '../net/name.ts';
import { loadSession, newIdentity, saveSession, type RoomSession } from '../net/session.ts';

interface Props {
  name: string;
  onName: (name: string) => void;
  code: string;
  onCode: (code: string) => void;
  /** Opened from a join link: name, code and Join only. */
  invited: boolean;
  /** `name` is empty when Practice was started without one. */
  onEnter: (session: RoomSession, name: string) => void;
  onCredits: () => void;
}

type Problem = 'name' | 'code' | { api: unknown; inPractice: boolean };

const FIELD = 'min-h-11 rounded-lg border border-ink/60 px-3';
const BUTTON = 'min-h-11 rounded-lg px-4 font-semibold disabled:opacity-50';

export function Home({ name, onName, code, onCode, invited, onEnter, onCredits }: Props) {
  const { t, i18n } = useTranslation();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);

  /** Makes a room. With `practice`, a game with bots is already on in it, and a name is not needed. */
  async function create(practice?: Practice) {
    const playerName = validName(name);
    if (!playerName && !practice) return setProblem('name');
    setProblem(null);
    setBusy(true);
    try {
      const made = await createRoom({
        name: playerName ?? t('home.player'),
        uiLang: i18n.language,
        practice,
      });
      saveSession(made);
      onEnter(made, playerName ?? '');
    } catch (error) {
      setProblem({ api: error, inPractice: practice !== undefined });
      setBusy(false);
    }
  }

  function join(event: FormEvent) {
    event.preventDefault();
    const playerName = validName(name);
    if (!playerName) return setProblem('name');
    if (!ROOM_CODE_PATTERN.test(code)) return setProblem('code');
    let session = loadSession(code);
    if (!session) {
      session = { code, ...newIdentity(), joined: true };
      saveSession(session);
    }
    onEnter(session, playerName);
  }

  function problemText(found: Problem): string {
    if (found === 'name') return t('home.needName');
    if (found === 'code') return t('home.badCode');
    const error = found.api;
    if (!(error instanceof ApiError)) return t('api.other', { code: String(error) });
    if (error.code === 'network') return t('api.network');
    if (error.code === 'rate-limited') {
      return t('api.rate-limited', { minutes: Math.ceil((error.retryAfterSec ?? 60) / 60) });
    }
    return t('api.other', { code: error.code });
  }

  /** Orange text on white is below AA contrast, so the colour is the border only. */
  const alert = problem && (
    <p className="rounded-lg border-2 border-orange px-3 py-2" role="alert">
      {problemText(problem)}
    </p>
  );
  const inPractice = problem !== null && typeof problem === 'object' && problem.inPractice;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 p-5">
      <header>
        {/* Always one row, so the picker is level with the heart. It is as wide as its language's
            name where there is room; a long Support label takes two lines before it gets narrower. */}
        <div className="-mt-2 flex items-center gap-1">
          {!invited && (
            <LanguagePicker className="mr-auto field-sizing-content max-w-max min-w-11 grow basis-28 text-ellipsis" />
          )}
          <SupportAuthor at="home" />
        </div>
        <h1 className="my-2">
          <Logo />
        </h1>
        <p>{t('app.tagline')}</p>
      </header>

      <input
        aria-label={t('home.name')}
        autoComplete="nickname"
        className={FIELD}
        dir={name ? 'auto' : undefined}
        onChange={(e) => onName(clipName(e.target.value))}
        placeholder={t('home.name')}
        value={name}
      />

      {!inPractice && alert}

      {invited ? (
        <form className="flex gap-2" onSubmit={join}>
          <input
            aria-label={t('home.code')}
            autoCapitalize="characters"
            autoComplete="off"
            className={`${FIELD} min-w-0 flex-1 uppercase`}
            dir={code ? 'ltr' : undefined}
            onChange={(e) => onCode(cleanCode(e.target.value))}
            placeholder={t('home.code')}
            value={code}
          />
          <button className={`${BUTTON} bg-blue text-paper`} type="submit">
            {t('home.join')}
          </button>
        </form>
      ) : (
        <>
          <button
            className={`${BUTTON} bg-blue text-paper`}
            disabled={busy}
            onClick={() => create()}
            type="button"
          >
            {t('home.create')}
          </button>

          <TvSteps />

          <PracticePanel busy={busy} onStart={create}>
            {inPractice && alert}
          </PracticePanel>
        </>
      )}

      <HowToPlay />

      {!invited && (
        <footer className="mt-auto">
          <button className="min-h-11 font-semibold underline" onClick={onCredits} type="button">
            {t('credits.title')}
          </button>
        </footer>
      )}
    </main>
  );
}
