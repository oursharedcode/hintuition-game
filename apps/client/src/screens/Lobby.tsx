// SPDX-License-Identifier: AGPL-3.0-only
//
// The Lobby: who sits where, the join link and QR code, the settings and Start (HN-ROOM-1, -7).
// The host's also has the steps for opening a TV (D-25).
// It also holds the room's socket, and shows the Game screen once a game has started. A guest's
// interface follows the language of the room's words (D-19).

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BOT_LANGS, checkLineup, TEAMS, wordLangName } from '@hintuition/shared';
import type { ClientMessage } from '@hintuition/shared';
import { JoinBox } from '../components/JoinBox.tsx';
import { PlayerControls } from '../components/PlayerControls.tsx';
import { SettingsPanel } from '../components/SettingsPanel.tsx';
import { Christmas } from '../components/Christmas.tsx';
import { SoundButton } from '../components/SoundButton.tsx';
import { StatusText } from '../components/StatusText.tsx';
import { SupportAuthor } from '../components/SupportAuthor.tsx';
import { BUTTON, FIELD } from '../components/styles.ts';
import { TeamColumn } from '../components/TeamColumn.tsx';
import { TvSteps } from '../components/TvSteps.tsx';
import { WordLangPicker } from '../components/WordLangPicker.tsx';
import { WordListLink } from '../components/WordListLink.tsx';
import { listOf, setLanguage } from '../i18n/index.ts';
import { guestLanguage } from '../i18n/languages.ts';
import { roomSocketUrl } from '../net/api.ts';
import { countStep, peopleWithBots } from '../net/count.ts';
import { seatOf } from '../net/game.ts';
import { showLanguageInAddress } from '../net/link.ts';
import { isLobbyError, unseated } from '../net/lobby.ts';
import { forgetSession, type RoomSession } from '../net/session.ts';
import { useRoomSocket } from '../net/useRoomSocket.ts';
import { Game, UNKNOWN_WORD, type Refusal } from './Game.tsx';

interface Props {
  session: RoomSession;
  name: string;
  onLeave: () => void;
}

export function Lobby({ session, name, onLeave }: Props) {
  const { t, i18n } = useTranslation();
  const { socket, status, room } = useRoomSocket(roomSocketUrl(session.code, session));
  const [refusal, setRefusal] = useState<Refusal | null>(null);

  // A refusal is about the move just tried, so it goes when that moment is over: the time ran out,
  // or the game began. Set while rendering, from the previous render's moment (see useHintFlight).
  const moment = `${room?.game?.turn} ${room?.game?.phase}`;
  const [seen, setSeen] = useState(moment);
  if (moment !== seen) {
    setSeen(moment);
    setRefusal(null);
  }

  useEffect(
    () =>
      socket?.onMessage((message) => {
        if (message.t === 'error') {
          setRefusal(message.card === undefined ? { code: message.code } : message);
        }
        if (message.t === 'hintWarning') setRefusal({ code: UNKNOWN_WORD });
      }),
    [socket],
  );

  // A joiner's first message names them, so they count as a player.
  useEffect(() => {
    if (status.kind === 'open') socket?.send({ t: 'hello', name });
  }, [socket, status.kind, name]);

  // The visitor counter's steps (D-34, D-41, D-42).
  const role = session.joined ? 'joined' : 'created';
  const inRoom = room !== null;
  const inGame = Boolean(room?.game);
  const over = room?.game?.phase === 'over';
  const botPeople = room?.game ? peopleWithBots(room.seats) : null;
  const botLevel = room?.settings.botLevel;
  // Whoever has no seat only looks on.
  const playsWithBots = room && seatOf(room, session.playerId) ? botPeople : null;
  useEffect(() => {
    if (inRoom) countStep({ e: 'room', role });
    if (inGame) countStep({ e: 'game', role });
    // A game with bots is reported by one tab alone, the one that made the room, but each player
    // in it by their own.
    if (role === 'created' && botPeople && botLevel)
      countStep({ e: 'bots', people: botPeople, level: botLevel });
    if (!playsWithBots) return;
    countStep({ e: 'withbots', people: playsWithBots, did: 'started' });
    if (over) countStep({ e: 'withbots', people: playsWithBots, did: 'finished' });
  }, [inRoom, inGame, over, role, botPeople, botLevel, playsWithBots]);

  // Whoever created the room has a picker of their own on Home, so only those who joined follow. It
  // is not saved as this device's choice. A file that cannot be fetched changes nothing.
  const follows = session.joined ? room?.settings.lang : undefined;
  useEffect(() => {
    if (!follows) return;
    const code = guestLanguage(follows, i18n.language, navigator.languages ?? [navigator.language]);
    if (!code) return;
    let here = true;
    setLanguage(code).then(
      () => here && showLanguageInAddress(code),
      () => undefined,
    );
    return () => {
      here = false;
    };
  }, [follows, i18n]);

  // A token the room will never take again is dropped, so that joining again starts fresh.
  const dead =
    status.kind === 'closed' && ['unknown-room', 'bad-token', 'expired'].includes(status.reason);
  useEffect(() => {
    if (dead) forgetSession(session.code);
  }, [dead, session.code]);

  function send(message: ClientMessage) {
    setRefusal(null);
    socket?.send(message);
  }

  function leave() {
    // Leaving on purpose frees the seat; a dropped connection keeps it (HN-ROOM-5).
    if (room && !room.game) socket?.send({ t: 'leaveSeat' });
    onLeave();
  }

  function leaveGame() {
    if (playsWithBots && !over) countStep({ e: 'withbots', people: playsWithBots, did: 'left' });
    leave();
  }

  const christmas = <Christmas game={room?.game} on={room?.settings.christmas} />;

  if (room?.game && status.kind !== 'closed') {
    return (
      <>
        <Game
          onLeave={leaveGame}
          onNewWord={() => setRefusal(null)}
          playerId={session.playerId}
          refusal={refusal}
          room={{ ...room, game: room.game }}
          send={send}
          status={status}
        />
        {christmas}
      </>
    );
  }

  // The one text that names the bots' languages lists them, each in itself.
  const langs = listOf(BOT_LANGS.map(wordLangName));
  const refusalText = (code: string) =>
    isLobbyError(code) ? t(`lobby.error.${code}`, { langs }) : t('api.other', { code });

  const isHost = room?.hostPlayerId === session.playerId;
  const problem = room ? checkLineup(room.seats) : null;
  const waiting = room ? unseated(room.players, room.seats) : [];
  // Controls do nothing while the socket is down, so they are switched off.
  const live = status.kind === 'open';
  const gone = status.kind === 'closed';

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 p-4">
      <div className="-mt-2 -mb-2 flex flex-wrap items-center justify-end gap-2">
        {/* Never narrower than a language's name: what does not fit beside it goes under it. A
            browser that cannot size a list by its chosen line ends a long one with "…". */}
        {isHost && room && !gone && !room.game && (
          <WordLangPicker
            className={`${FIELD} mr-auto field-sizing-content max-w-max min-w-28 grow basis-28 bg-paper text-ellipsis supports-[field-sizing:content]:basis-auto`}
            disabled={!live}
            send={send}
            value={room.settings.lang}
          />
        )}
        <SoundButton christmas={room?.settings.christmas} />
        <SupportAuthor at="lobby" />
      </div>
      {isHost && room && !gone && !room.game && <WordListLink lang={room.settings.lang} />}
      <h1 className="text-2xl font-bold">{t('room.title', { code: session.code })}</h1>
      <p aria-live="polite" data-testid="socket-status">
        <StatusText status={status} />
      </p>

      {room && !gone && !room.game && (
        <fieldset className="flex min-w-0 flex-col gap-4" disabled={!live}>
          <JoinBox code={room.code} />
          {isHost && <TvSteps />}

          <div className="grid grid-cols-2 items-start gap-2">
            {TEAMS.map((team) => (
              <TeamColumn
                key={team}
                playerId={session.playerId}
                room={room}
                send={send}
                team={team}
              />
            ))}
          </div>
          {/* Why the empty seats offer no bot, and why the bots left when the words changed. */}
          {isHost && problem && !BOT_LANGS.includes(room.settings.lang) && (
            <p data-testid="no-bots">{t('lobby.error.no-bots', { langs })}</p>
          )}

          {waiting.length > 0 && (
            <section className="flex flex-col gap-2" data-testid="unseated">
              <h2 className="font-bold">{t('lobby.unseated')}</h2>
              <ul className="flex flex-col gap-3">
                {waiting.map((p) => (
                  <li className="flex flex-col gap-1" key={p.playerId}>
                    <span className={`break-words ${p.connected ? '' : 'opacity-70'}`}>
                      {p.connected ? p.name : t('room.away', { name: p.name })}
                    </span>
                    {isHost && p.playerId !== session.playerId && (
                      <PlayerControls
                        name={p.name}
                        playerId={p.playerId}
                        seats={room.seats}
                        send={send}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <SettingsPanel canChange={isHost} send={send} settings={room.settings} />

          {refusal && (
            <p className="rounded-lg border-2 border-orange px-3 py-2" role="alert">
              {refusalText(refusal.code)}
            </p>
          )}

          {problem && <p data-testid="lineup">{refusalText(problem)}</p>}
          {isHost ? (
            <button
              className={`${BUTTON} bg-blue text-paper`}
              disabled={problem !== null}
              onClick={() => send({ t: 'start' })}
              type="button"
            >
              {t('lobby.start')}
            </button>
          ) : (
            <p>{t('lobby.waitForHost')}</p>
          )}
        </fieldset>
      )}

      <button className={`${BUTTON} border-2 border-ink`} onClick={leave} type="button">
        {t('room.leave')}
      </button>
      {christmas}
    </main>
  );
}
