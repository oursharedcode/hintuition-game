// SPDX-License-Identifier: AGPL-3.0-only
//
// The room's settings (HN-ROOM-7, D-9, D-10, D-28, D-29). The host changes them; everyone else
// reads them. The bot level is there only when the words are in a language that has bots.

import { useTranslation } from 'react-i18next';
import { BOT_LANGS, settingsPatch, THEMES } from '@hintuition/shared';
import type { ClientMessage, RoomView, Theme } from '@hintuition/shared';
import { pickTheme } from '../net/lobby.ts';
import { BotLevelPicker } from './BotLevelPicker.tsx';
import { FIELD } from './styles.ts';
import { WordLangPicker } from './WordLangPicker.tsx';
import { WordListLink } from './WordListLink.tsx';

const BOARDS = ['4x5', '5x5'] as const;
const DIFFICULTIES = ['easy', 'normal', 'hard'] as const;
const TIMERS = [0, 60, 90, 120, 180] as const;

interface Props {
  settings: RoomView['settings'];
  canChange: boolean;
  send: (message: ClientMessage) => void;
}

export function SettingsPanel({ settings, canChange, send }: Props) {
  const { t } = useTranslation();

  /** A select's value is a string; the protocol's own schema turns it back into a patch. */
  function change(patch: Record<string, unknown>) {
    const checked = settingsPatch.safeParse(patch);
    if (checked.success) send({ t: 'settings', settings: checked.data });
  }

  /** "All words" is the empty value. */
  const changeTheme = (at: 0 | 1, value: string) =>
    change({ themes: pickTheme(settings.themes, at, value === '' ? null : (value as Theme)) });

  const row = 'flex items-center justify-between gap-3';
  /**
   * A select is as wide as its longest option, which in some languages is wider than a phone; this
   * one may be narrower, and the fieldset (min-w-0) then keeps to the screen (HN-UI-4).
   */
  const select = `${FIELD} min-w-0`;
  const [first, second] = settings.themes;
  const themeOptions = (themes: readonly Theme[]) =>
    themes.map((theme) => (
      <option key={theme} value={theme}>
        {t(`lobby.themes.${theme}`)}
      </option>
    ));

  return (
    <fieldset className="flex min-w-0 flex-col gap-2" disabled={!canChange}>
      <legend className="mb-2 font-bold">{t('lobby.settings')}</legend>
      <label className={row}>
        <span>{t('lobby.board')}</span>
        <select
          className={select}
          onChange={(e) => change({ board: e.target.value })}
          value={settings.board}
        >
          {BOARDS.map((board) => (
            <option key={board} value={board}>
              {t(`lobby.boardSize.${board}`)}
            </option>
          ))}
        </select>
      </label>
      {/* The host's is at the top of the Lobby. */}
      {!canChange && (
        <label className={row}>
          <span>{t('lobby.wordLang')}</span>
          <WordLangPicker className={select} send={send} value={settings.lang} />
        </label>
      )}
      {!canChange && <WordListLink lang={settings.lang} />}
      <label className={row}>
        <span>{t('lobby.theme')}</span>
        <select
          className={select}
          onChange={(e) => changeTheme(0, e.target.value)}
          value={first ?? ''}
        >
          <option value="">{t('lobby.allWords')}</option>
          {themeOptions(THEMES)}
        </select>
      </label>
      {second && (
        <label className={row}>
          <span>{t('lobby.secondTheme')}</span>
          <select
            className={select}
            onChange={(e) => changeTheme(1, e.target.value)}
            value={second}
          >
            {themeOptions(THEMES.filter((theme) => theme !== first))}
          </select>
        </label>
      )}
      <label className={row}>
        <span>{t('lobby.difficulty')}</span>
        <select
          aria-describedby="difficulty-help"
          className={select}
          onChange={(e) => change({ difficulty: e.target.value })}
          value={settings.difficulty}
        >
          {DIFFICULTIES.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {t(`lobby.difficulties.${difficulty}`)}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm" id="difficulty-help">
        {t(`lobby.difficultyHelp.${settings.difficulty}`)}
      </p>
      {BOT_LANGS.includes(settings.lang) && (
        <BotLevelPicker onChange={(botLevel) => change({ botLevel })} value={settings.botLevel} />
      )}
      {(['hintSec', 'guessSec'] as const).map((key) => (
        <label className={row} key={key}>
          <span>{t(`lobby.${key}`)}</span>
          <select
            className={select}
            onChange={(e) => change({ [key]: Number(e.target.value) })}
            value={settings[key]}
          >
            {TIMERS.map((seconds) => (
              <option key={seconds} value={seconds}>
                {seconds === 0 ? t('lobby.timerOff') : t('lobby.timerSeconds', { seconds })}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="flex items-center gap-3">
        <input
          checked={settings.christmas}
          className="size-11 shrink-0 accent-blue"
          onChange={(e) => change({ christmas: e.target.checked })}
          type="checkbox"
        />
        <span>{t('lobby.christmas')}</span>
      </label>
    </fieldset>
  );
}
