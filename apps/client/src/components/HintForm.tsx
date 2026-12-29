// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hinter's bar: one word and a number from 1 to 9 (HN-PLAY-3). The server checks the word
// (HN-PLAY-5) and says why it refuses one. A word that the team's bot does not know is not refused:
// the Hinter is told, and may change it or send it anyway (HN-BOT-7). On a phone turned sideways
// the word has a row of its own, above the number and Send.

import { useEffect, useState, type FormEvent, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClientMessage } from '@hintuition/shared';
import { BUTTON, FIELD } from './styles.ts';
import { useWordLang } from './word-lang.ts';

/**
 * − and + keep the cursor in the word box. Tapping a button would otherwise take focus, close
 * the phone keyboard, and Android Chrome could leave the area it covered white (Gate 3 game).
 * Tab and Enter still reach the buttons.
 */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** When the keyboard closes anyway (Send, or a tap elsewhere), the page snaps back to the top. */
function useResetScrollOnKeyboardClose(): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const onResize = () => {
      if (viewport.height >= window.innerHeight * 0.9) window.scrollTo(0, 0);
    };
    viewport.addEventListener('resize', onResize);
    return () => viewport.removeEventListener('resize', onResize);
  }, []);
}

interface Props {
  send: (message: ClientMessage) => void;
  /** The word just sent is one that the bot does not know. */
  unknownWord: boolean;
  /** That word is being changed. */
  onNewWord: () => void;
}

export function HintForm({ send, unknownWord, onNewWord }: Props) {
  const { t } = useTranslation();
  const lang = useWordLang();
  const [word, setWord] = useState('');
  const [count, setCount] = useState(1);
  useResetScrollOnKeyboardClose();

  function submit(event: FormEvent) {
    event.preventDefault();
    send({ t: 'hint', word, count });
  }

  return (
    <div className="flex flex-col gap-2 side:gap-1">
      {unknownWord && (
        <div className="flex items-center gap-2 rounded-lg border-2 border-orange py-1 ps-3 pe-1 side:py-0.5 side:ps-2 side:pe-0.5">
          <p className="min-w-0 flex-1 side:text-sm side:leading-tight" role="alert">
            {t('game.unknownWord')}
          </p>
          <button
            className={`${BUTTON} max-w-1/2 border border-ink/60 side:px-2 side:text-sm side:leading-tight`}
            data-testid="send-anyway"
            onClick={() => send({ t: 'hint', word, count, force: true })}
            type="button"
          >
            {t('game.sendAnyway')}
          </button>
        </div>
      )}
      <form className="flex items-center gap-1 side:flex-wrap" onSubmit={submit}>
        <input
          aria-label={t('game.hintWord')}
          autoCapitalize="none"
          autoComplete="off"
          className={`${FIELD} min-w-0 flex-1 side:basis-full`}
          data-testid="hint-word"
          // The placeholder runs the page's way; the word, its own.
          dir={word ? 'auto' : undefined}
          enterKeyHint="send"
          lang={word ? lang : undefined}
          maxLength={40}
          onChange={(e) => {
            setWord(e.target.value);
            if (unknownWord) onNewWord();
          }}
          placeholder={t('game.hintWord')}
          spellCheck={false}
          value={word}
        />
        <button
          aria-label={t('game.less')}
          className={`${BUTTON} min-w-11 border border-ink/60 px-0`}
          disabled={count <= 1}
          onClick={() => setCount((c) => c - 1)}
          onMouseDown={keepFocus}
          type="button"
        >
          −
        </button>
        <output
          aria-label={t('game.count')}
          className="w-6 text-center text-lg font-bold"
          data-testid="hint-count"
        >
          {count}
        </output>
        <button
          aria-label={t('game.more')}
          className={`${BUTTON} min-w-11 border border-ink/60 px-0`}
          disabled={count >= 9}
          onClick={() => setCount((c) => c + 1)}
          onMouseDown={keepFocus}
          type="button"
        >
          +
        </button>
        <button className={`${BUTTON} bg-blue text-paper side:ms-1 side:flex-1`} type="submit">
          {t('game.send')}
        </button>
      </form>
    </div>
  );
}
