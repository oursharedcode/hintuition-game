// SPDX-License-Identifier: AGPL-3.0-only
//
// The Board screen (HN-UI-6, D-7): a view-only page for a TV or laptop that everyone in the room
// can see. In the lobby the top line says to scan the code (D-31), and under it are a large join QR
// on the left, the names in the middle and the Support panel at the right; in a game, a large board
// with the score, whose turn it is and the hint, and on the right the names and the history of the
// game. The whole page fits the screen with no scrolling, on any TV: only the history scrolls, in
// its own box (D-26; `.tv` in styles/index.css, where `min-h-135` is the height the page is drawn
// for). Its socket has no player, so the server sends it only what a Guesser sees, with no
// suggestions (design §3); it sends nothing.

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameView, RoomView } from '@hintuition/shared';
import { Card } from '../components/Card.tsx';
import { HintFlyer, useHintFlight } from '../components/HintFlyer.tsx';
import { HintLog } from '../components/HintLog.tsx';
import { JoinBox } from '../components/JoinBox.tsx';
import { Nudge } from '../components/Nudge.tsx';
import { CardsLeft, GuessTint, HintLine, TurnLine } from '../components/Scoreboard.tsx';
import { SeatList } from '../components/SeatList.tsx';
import { Christmas } from '../components/Christmas.tsx';
import { SoundButton } from '../components/SoundButton.tsx';
import { StatusText } from '../components/StatusText.tsx';
import { SupportAuthor } from '../components/SupportAuthor.tsx';
import { BUTTON } from '../components/styles.ts';
import { TimerBar } from '../components/TimerBar.tsx';
import { listOf } from '../i18n/index.ts';
import { roomSocketUrl } from '../net/api.ts';
import { keepScreenAwake } from '../net/awake.ts';
import { layoutOf } from '../net/game.ts';
import { unseated } from '../net/lobby.ts';
import type { SocketStatus } from '../net/socket.ts';
import { tvScale } from '../net/tv.ts';
import { useRoomSocket } from '../net/useRoomSocket.ts';

interface Props {
  code: string;
  onLeave: () => void;
}

/** The largest a card's word is drawn, in px on the 960×540 the screen is drawn for. */
const WORD_PX = 36;

export function Board({ code, onLeave }: Props) {
  const { status, room } = useRoomSocket(roomSocketUrl(code, 'board'));
  // The TV must not go black while people think (D-26).
  useEffect(() => keepScreenAwake(), []);

  return (
    <div className="tv">
      {room?.game && status.kind !== 'closed' ? (
        <BoardGame onLeave={onLeave} room={{ ...room, game: room.game }} status={status} />
      ) : (
        <BoardLobby code={code} onLeave={onLeave} room={room} status={status} />
      )}
      <Christmas game={room?.game} on={room?.settings.christmas} />
    </div>
  );
}

function BoardLobby({
  code,
  room,
  status,
  onLeave,
}: {
  code: string;
  room: RoomView | null;
  status: SocketStatus;
  onLeave: () => void;
}) {
  const { t } = useTranslation();
  const gone = status.kind === 'closed';
  const waiting = room ? unseated(room.players, room.seats) : [];

  return (
    <main className="flex h-dvh min-h-135 flex-col gap-3 overflow-hidden p-4">
      <header className="flex items-center gap-4">
        {/* What to do with the code under it, in a size that leaves room for two lines, as Tamil
            needs. A room that cannot be shown has no code there, so its title says which code
            this was. */}
        {(room || gone) && (
          <h1 className="min-w-0 text-2xl font-bold">
            {gone ? t('room.title', { code }) : t('board.scan')}
          </h1>
        )}
        <button
          className={`${BUTTON} ms-auto shrink-0 border border-ink/60`}
          onClick={onLeave}
          type="button"
        >
          {t('room.leave')}
        </button>
        <SoundButton christmas={room?.settings.christmas} />
      </header>
      {status.kind !== 'open' && (
        <p aria-live="polite" className="text-xl" data-testid="socket-status">
          <BoardStatus status={status} />
        </p>
      )}

      {!room || gone ? <SupportAuthor at="lobby" /> : null}
      {/* The join code on the left, the names in the middle, and the Support panel in place of
          the small button at the top right, in the lobby only (D-24, D-26). */}
      {room && !gone && (
        <div className="flex min-h-0 flex-1 items-start gap-6">
          <JoinBox code={room.code} large />
          <div
            className="flex max-h-full min-w-0 flex-1 flex-col gap-3 overflow-y-auto"
            tabIndex={0}
          >
            <SeatList room={room} />
            {waiting.length > 0 && (
              <section data-testid="unseated">
                <h2 className="font-bold">{t('lobby.unseated')}</h2>
                <p className="break-words">{listOf(waiting.map((p) => p.name))}</p>
              </section>
            )}
            <p>{t('lobby.waitForHost')}</p>
          </div>
          <SupportAuthor at="lobby" panel />
        </div>
      )}
    </main>
  );
}

function BoardGame({
  room,
  status,
  onLeave,
}: {
  room: RoomView & { game: GameView };
  status: SocketStatus;
  onLeave: () => void;
}) {
  const { t } = useTranslation();
  const { game } = room;
  const over = game.phase === 'over';
  const { cols, rows } = layoutOf(game.words.length);
  const hintWord = useRef<HTMLSpanElement>(null);
  const { flight, land } = useHintFlight(game);
  const wordPx = Math.round(WORD_PX * useTvScale());

  // The board takes the height the top bar and the hint line leave; the names and the history
  // have the column on the right, on a screen of any width.
  return (
    <GuessTint game={game} lang={room.settings.lang}>
      <main className="flex h-dvh min-h-135 w-full gap-4 overflow-hidden p-4">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          <header className="flex flex-wrap items-center gap-x-6 gap-y-1 text-2xl">
            <CardsLeft game={game} />
            <span className="flex-1" />
            <button
              className={`${BUTTON} border border-ink/60 text-base`}
              onClick={onLeave}
              type="button"
            >
              {t('room.leave')}
            </button>
            <SoundButton christmas={room.settings.christmas} />
            <SupportAuthor at={over ? 'over' : 'game'} heart />
          </header>
          <TurnLine className="px-3 py-1 text-2xl" game={game} />
          <TimerBar game={game} settings={room.settings} />
          {status.kind !== 'open' && (
            <p aria-live="polite" className="text-lg" data-testid="socket-status">
              <BoardStatus status={status} />
            </p>
          )}

          <section
            aria-label={t('game.board')}
            className="grid min-h-0 flex-1 gap-2"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            }}
          >
            {game.words.map((word, card) => {
              const revealed = game.revealed[card] !== null;
              return (
                <Card
                  clash={false}
                  key={card}
                  kind={game.map[card] ?? null}
                  large
                  mine={null}
                  missed={over && !revealed}
                  picks={[]}
                  revealed={revealed}
                  word={word}
                  wordPx={wordPx}
                />
              );
            })}
          </section>

          {/* The hint line keeps its height with no hint up, so the board never jumps. */}
          <div className="flex min-h-10 items-center text-lg">
            <HintLine game={game} large waiting={flight !== null} wordRef={hintWord} />
          </div>
        </div>

        <aside className="flex w-72 shrink-0 flex-col gap-2">
          <p className="font-bold">{t('room.title', { code: room.code })}</p>
          <SeatList room={room} />
          <section
            aria-label={t('game.log')}
            className="flex min-h-0 flex-1 flex-col gap-1"
            data-testid="board-log"
          >
            <h2 className="text-xl font-bold">{t('game.log')}</h2>
            {/* The one part that scrolls: the newest turn is at the top, so it always shows. */}
            <div
              className="min-h-0 flex-1 overflow-y-auto text-lg"
              data-testid="board-log-scroll"
              tabIndex={0}
            >
              <HintLog game={game} large />
            </div>
          </section>
        </aside>
      </main>
      {flight && (
        <HintFlyer flight={flight} key={flight.key} large onLand={land} target={hintWord} />
      )}
      {/* A Board screen has no controls: the nudge passes along its foot (D-52). */}
      <Nudge game={game} />
    </GuessTint>
  );
}

/** The connection in words; a full room means it already has its Board screens (HN-ROOM-8). */
function BoardStatus({ status }: { status: SocketStatus }) {
  const { t } = useTranslation();
  if (status.kind === 'closed' && status.reason === 'room-full') return t('board.full');
  return <StatusText status={status} />;
}

/** The Board screen's scale now; it follows the window (a TV's never changes). */
function useTvScale(): number {
  return useSyncExternalStore(onResize, () => tvScale(window.innerWidth, window.innerHeight));
}

function onResize(again: () => void) {
  window.addEventListener('resize', again);
  return () => window.removeEventListener('resize', again);
}
