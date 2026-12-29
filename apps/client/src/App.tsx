// SPDX-License-Identifier: AGPL-3.0-only
//
// Which screen shows is plain state: there are few screens, two deep links, `?room=CODE` and
// a Board screen's `?room=CODE&view=board`, and the TV page, `/hintuition/tv` (D-25).

import { useState } from 'react';
import { ROOM_CODE_PATTERN } from '@hintuition/shared';
import i18n from './i18n/index.ts';
import { boardFromSearch, isTvPage, roomFromSearch, showRoomInAddress } from './net/link.ts';
import { loadName, saveName } from './net/name.ts';
import { loadSession, type RoomSession } from './net/session.ts';
import { Board } from './screens/Board.tsx';
import { Credits } from './screens/Credits.tsx';
import { Home } from './screens/Home.tsx';
import { Lobby } from './screens/Lobby.tsx';
import { TvPage } from './screens/TvPage.tsx';

type Screen =
  | { kind: 'home' }
  | { kind: 'tv' }
  | { kind: 'credits' }
  | { kind: 'room'; session: RoomSession; name: string }
  | { kind: 'board'; code: string };

/**
 * A Board screen link opens the Board screen, even in a browser that has a seat in that room. A
 * refresh, or a link to a room this browser is already in, goes straight back (HN-ROOM-5). The
 * TV page never enters a player's room.
 */
function firstScreen(code: string, board: boolean, tv: boolean): Screen {
  if (board && ROOM_CODE_PATTERN.test(code)) return { kind: 'board', code };
  if (tv) return { kind: 'tv' };
  const session = ROOM_CODE_PATTERN.test(code) ? loadSession(code) : null;
  // Whoever came by Join has typed a name; Practice can be started without one.
  const name = loadName() || (session && !session.joined ? noName() : '');
  return session && name ? { kind: 'room', session, name } : { kind: 'home' };
}

/** What someone who started Practice without typing a name is called. */
const noName = () => i18n.t('home.player');

export function App() {
  const [linked] = useState(() => roomFromSearch(window.location.search));
  // A TV that leaves its Board screen goes back to the TV page.
  const [tv] = useState(() => isTvPage(window.location.pathname, import.meta.env.BASE_URL));
  const [screen, setScreen] = useState<Screen>(() =>
    firstScreen(linked, boardFromSearch(window.location.search), tv),
  );
  // Held here so that they survive a visit to Credits.
  const [name, setName] = useState(() => loadName());
  const [code, setCode] = useState(linked);
  // A join link opens the invited Home (D-19); leaving a room goes back to the host's.
  const [invited, setInvited] = useState(linked !== '');

  if (screen.kind === 'credits') {
    return <Credits onBack={() => setScreen({ kind: 'home' })} />;
  }

  function leaveRoom() {
    showRoomInAddress(null);
    setCode('');
    setInvited(false);
    setScreen({ kind: tv ? 'tv' : 'home' });
  }

  if (screen.kind === 'tv') {
    return (
      <TvPage
        onBoard={(boardCode) => {
          showRoomInAddress(boardCode, true);
          setScreen({ kind: 'board', code: boardCode });
        }}
      />
    );
  }

  if (screen.kind === 'room') {
    return <Lobby session={screen.session} name={screen.name} onLeave={leaveRoom} />;
  }

  if (screen.kind === 'board') {
    return <Board code={screen.code} onLeave={leaveRoom} />;
  }

  return (
    <Home
      name={name}
      onName={setName}
      code={code}
      onCode={setCode}
      invited={invited}
      onCredits={() => setScreen({ kind: 'credits' })}
      onEnter={(session, playerName) => {
        if (playerName) {
          saveName(playerName);
          setName(playerName);
        }
        showRoomInAddress(session.code);
        setScreen({ kind: 'room', session, name: playerName || noName() });
      }}
    />
  );
}
