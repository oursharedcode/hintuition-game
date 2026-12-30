// SPDX-License-Identifier: AGPL-3.0-only
//
// The game screen (design §7.3): scores and whose turn it is, the timer, the board, and a bar
// for whatever this player does now: give the hint, pick and reveal cards, or wait. It fits a
// 360×640 phone with no scrolling (HN-UI-4): on a phone the history of the game is a strip of
// three lines under the board, which scrolls in its own box (D-26); a wide screen has it in a
// column on the right. A phone turned sideways (`side:`, D-37) has the board at full height and
// everything else in a column beside it. When the game ends the same board shows the full map,
// with the host's rematch buttons (HN-PLAY-7). While a player has been away for a minute, the host
// has a button that lets a bot play their seat (HN-ROOM-6). The Lobby holds the socket and shows
// this screen once the game has started.

import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClientMessage, GameView, RoomView } from '@hintuition/shared';
import { Card } from '../components/Card.tsx';
import { HintFlyer, useHintFlight } from '../components/HintFlyer.tsx';
import { HintForm } from '../components/HintForm.tsx';
import { HintLog } from '../components/HintLog.tsx';
import { Nudge } from '../components/Nudge.tsx';
import { CardsLeft, GuessTint, HintLine, TurnLine } from '../components/Scoreboard.tsx';
import { PaperPlane, ShareButton } from '../components/ShareButton.tsx';
import { StatusText } from '../components/StatusText.tsx';
import { SoundButton } from '../components/SoundButton.tsx';
import { SupportAuthor } from '../components/SupportAuthor.tsx';
import { BUTTON } from '../components/styles.ts';
import { TimerBar } from '../components/TimerBar.tsx';
import {
  canEndTurn,
  dutyOf,
  initialOf,
  isGameError,
  layoutOf,
  pickOf,
  seatOf,
  suggestTaps,
  takeoverSeats,
} from '../net/game.ts';
import { gameLink } from '../net/lobby.ts';
import type { SocketStatus } from '../net/socket.ts';

export interface Refusal {
  code: string;
  card?: number;
}

/** Not an error: the server holds back a hint that the bot Guesser does not know (HN-BOT-7). */
export const UNKNOWN_WORD = 'unknown-word';

interface Props {
  room: RoomView & { game: GameView };
  playerId: string;
  status: SocketStatus;
  refusal: Refusal | null;
  /** The Hinter changes a word that the bot does not know, so the refusal is out of date. */
  onNewWord: () => void;
  send: (message: ClientMessage) => void;
  onLeave: () => void;
}

export function Game({ room, playerId, status, refusal, onNewWord, send, onLeave }: Props) {
  const { t } = useTranslation();
  const { game } = room;
  const hintWord = useRef<HTMLSpanElement>(null);
  // What this player does now: the Hinter's nudge stands on it, and never covers it (D-52).
  const controls = useRef<HTMLFieldSetElement>(null);
  const { flight, land } = useHintFlight(game);
  const over = game.phase === 'over';
  const live = status.kind === 'open';
  const seat = seatOf(room, playerId);
  const duty = dutyOf(game, seat);
  const pick = pickOf(game, seat?.id);
  const { cols, rows } = layoutOf(game.words.length);
  const unknownWord = refusal?.code === UNKNOWN_WORD;
  const takeovers = takeoverSeats(room, playerId);

  function tap(card: number) {
    if (!seat) return;
    for (const c of suggestTaps(game, seat.id, card)) send({ t: 'suggest', card: c });
  }

  const refusalText = (r: Refusal) =>
    isGameError(r.code)
      ? t(`game.error.${r.code}`, { word: r.card === undefined ? '' : (game.words[r.card] ?? '') })
      : t('api.other', { code: r.code });

  return (
    <GuessTint game={game} lang={room.settings.lang}>
      <main className="mx-auto flex h-dvh w-full max-w-5xl side:pr-[env(safe-area-inset-right)] side:pb-[env(safe-area-inset-bottom)] side:pl-[env(safe-area-inset-left)] lg:gap-4 lg:p-4">
        <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col side:grid side:max-w-none side:grid-cols-[minmax(0,5fr)_minmax(17.5rem,3fr)] side:grid-rows-[auto_minmax(0,1fr)]">
          <div className="side:col-start-2">
            <header className="flex flex-col gap-1 px-2 pt-2 side:ps-0">
              <div className="flex items-center gap-3 side:gap-1">
                <CardsLeft game={game} />
                <span className="flex-1" />
                <button
                  className={`${BUTTON} border border-ink/60 side:min-w-11 side:px-2 side:text-sm`}
                  onClick={onLeave}
                  type="button"
                >
                  {t('room.leave')}
                </button>
                <SoundButton christmas={room.settings.christmas} />
                <SupportAuthor at={game.phase === 'over' ? 'over' : 'game'} heart />
              </div>
              <TurnLine
                aside={
                  <span className="text-sm side:leading-tight">
                    {seat ? t(`game.you.${seat.team}.${seat.role}`) : t('game.you.none')}
                  </span>
                }
                className="px-2 py-0.5 side:text-sm side:leading-tight"
                game={game}
              />
            </header>

            <div className="px-2 pt-1 side:ps-0">
              <TimerBar game={game} settings={room.settings} />
            </div>
            {!live && (
              <p aria-live="polite" className="px-2 text-sm side:ps-0" data-testid="socket-status">
                <StatusText status={status} />
              </p>
            )}
          </div>

          <section
            aria-label={t('game.board')}
            className="grid min-h-0 flex-1 gap-1 p-2 side:col-start-1 side:row-span-2 side:row-start-1"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            }}
          >
            {game.words.map((word, card) => {
              const revealed = game.revealed[card] !== null;
              const pickers = game.suggestions[card] ?? [];
              return (
                <Card
                  clash={refusal?.card === card}
                  hinter={seat?.role === 'hinter'}
                  key={card}
                  missed={over && !revealed}
                  kind={game.map[card] ?? null}
                  mine={pick === card && seat ? seat.team : null}
                  onTap={duty === 'guess' && live && !revealed ? () => tap(card) : undefined}
                  picks={pickers.map((id) => ({
                    initial: initialOf(room.seats, id),
                    name: room.seats.find((s) => s.id === id)?.name ?? '',
                  }))}
                  revealed={revealed}
                  word={word}
                />
              );
            })}
          </section>

          {/* Sideways, a browser's bars can leave too little height for all of it. Then it scrolls,
              and `flex-col-reverse` starts it at its end, where the buttons are. */}
          <footer className="px-2 pb-2 side:col-start-2 side:flex side:min-h-0 side:flex-col-reverse side:overflow-y-auto side:ps-0 side:pt-1">
            <div className="flex flex-col gap-2 side:min-h-full side:shrink-0 side:gap-1">
              {/* A fixed height in play, so the board keeps its size as the history grows; sideways,
                whatever the rest of the column leaves, and nothing while a refusal needs the room.
                It takes focus, so a keyboard can scroll it. */}
              <section
                aria-label={t('game.log')}
                className={`overflow-y-auto rounded-lg bg-paper/60 px-2 py-0.5 text-sm side:h-auto side:max-h-none side:min-h-6 side:flex-1 side:basis-0 lg:hidden ${over ? 'max-h-36' : 'h-16'} ${refusal || takeovers.length > 0 ? 'side:hidden' : ''}`}
                data-testid="phone-log"
                tabIndex={0}
              >
                <HintLog compact game={game} />
              </section>
              {refusal && !unknownWord && (
                <p
                  className="rounded-lg border-2 border-orange px-3 py-1 side:mt-auto side:px-2 side:py-0.5 side:text-sm side:leading-tight"
                  role="alert"
                >
                  {refusalText(refusal)}
                </p>
              )}
              {takeovers.map((away) => (
                <button
                  className={`${BUTTON} border border-ink/60 side:mt-auto side:text-sm`}
                  data-testid="takeover"
                  disabled={!live}
                  key={away.id}
                  onClick={() => send({ t: 'botTakeover', seatId: away.id })}
                  type="button"
                >
                  {t('game.takeover', { name: away.name })}
                </button>
              ))}
              <HintLine game={game} waiting={flight !== null} wordRef={hintWord} />
              <fieldset
                className={`min-w-0 ${unknownWord ? 'side:mt-auto' : ''}`}
                disabled={!live}
                ref={controls}
              >
                <Duties
                  duty={duty}
                  game={game}
                  isHost={room.hostPlayerId === playerId}
                  onNewWord={onNewWord}
                  pick={pick}
                  send={send}
                  unknownWord={unknownWord}
                />
              </fieldset>
            </div>
          </footer>
        </div>

        <aside className="hidden w-64 shrink-0 overflow-y-auto pt-2 lg:block">
          <h2 className="mb-2 font-bold">{t('game.log')}</h2>
          <HintLog game={game} />
        </aside>
      </main>
      {flight && <HintFlyer flight={flight} key={flight.key} onLand={land} target={hintWord} />}
      <Nudge floor={controls} game={game} />
    </GuessTint>
  );
}

/** The controls for what this player does now. */
function Duties({
  duty,
  game,
  isHost,
  onNewWord,
  pick,
  send,
  unknownWord,
}: {
  duty: ReturnType<typeof dutyOf>;
  game: GameView;
  isHost: boolean;
  onNewWord: () => void;
  pick: number | null;
  send: (message: ClientMessage) => void;
  unknownWord: boolean;
}) {
  const { t, i18n } = useTranslation();
  switch (duty) {
    case 'hint':
      return (
        <HintForm
          key={game.log.length}
          onNewWord={onNewWord}
          send={send}
          unknownWord={unknownWord}
        />
      );
    case 'guess':
      return (
        <div className="flex flex-col gap-1">
          {pick === null && <p className="text-sm">{t('game.pickFirst')}</p>}
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`${BUTTON} bg-blue text-paper`}
              data-testid="reveal"
              disabled={pick === null}
              onClick={() => pick !== null && send({ t: 'reveal', card: pick })}
              type="button"
            >
              {t('game.reveal')}
            </button>
            <button
              className={`${BUTTON} border-2 border-ink`}
              data-testid="end-turn"
              disabled={!canEndTurn(game)}
              onClick={() => send({ t: 'endTurn' })}
              type="button"
            >
              {t('game.endTurn')}
            </button>
          </div>
        </div>
      );
    case 'over':
      return (
        <div className="flex flex-col gap-2">
          {isHost ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                className={`${BUTTON} bg-blue text-paper`}
                data-testid="rematch"
                onClick={() => send({ t: 'rematch', swap: false })}
                type="button"
              >
                {t('game.playAgain')}
              </button>
              <button
                className={`${BUTTON} border-2 border-ink`}
                data-testid="rematch-swap"
                onClick={() => send({ t: 'rematch', swap: true })}
                type="button"
              >
                {t('game.swapTeams')}
              </button>
            </div>
          ) : (
            <p className="py-2">{t('game.waitRematch')}</p>
          )}
          {/* After a game, the game itself is what a player passes on: its address, not the room's. */}
          <ShareButton
            className="border-2 border-ink"
            data={{
              title: t('app.name'),
              text: `${t('app.name')}: ${t('app.tagline')}`,
              url: gameLink(window.location.origin, import.meta.env.BASE_URL, i18n.language),
            }}
            label={t('game.share')}
            mark={<PaperPlane />}
            testId="share-game"
            what="game"
          />
        </div>
      );
    default:
      return (
        <p className="py-2">
          {game.phase === 'hint'
            ? t(`game.waitHint.${game.turn}`)
            : t(`game.waitGuess.${game.turn}`)}
        </p>
      );
  }
}
