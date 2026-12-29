// SPDX-License-Identifier: AGPL-3.0-only
//
// A game with bots, played to its end (T-6.8, HN-NFR-4). The bots move on their own, at their own
// pace, and no test knows what they will do: so the game is followed on one player's page, state
// by state as the server sends it. The people move when it is their turn, and the test waits for
// every other move. What a bot's hint was aimed at reaches no screen before the game ends, and
// every screen after (HN-BOT-8).

import { expect, type Page } from '@playwright/test';
import type { GameView } from '../packages/shared/src/index.ts';

type Team = 'blue' | 'orange';

/**
 * How long to wait for one move. A bot moves within 4 s, or 10 s later when it could not; and
 * the laptop these run on can hold all traffic for 10 s, twice in a row.
 */
const MOVE_MS = 60_000;

/**
 * What the people do when a move is theirs, given the game as the followed page has it. Each call
 * makes one move and no more: a hint, one card, or the end of the turn. A move with no entry here
 * is a bot's.
 */
export type Moves = Partial<
  Record<`${Team}/${'hint' | 'guess'}`, (game: GameView) => Promise<void>>
>;

/**
 * Follows the room on this page: the answer is its game as last sent, or nothing in the Lobby.
 * A game that is not over must not say what any hint was aimed at, to a Hinter either.
 */
export function followGame(page: Page, who: string, leaks: string[]): () => GameView | undefined {
  let last: GameView | undefined;
  page.on('websocket', (socket) => {
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t !== 'state') return;
      last = message.room.game ?? undefined;
      if (!last || last.phase === 'over') return;
      last.log.forEach((entry, i) => {
        if (entry.intended) leaks.push(`${who}: hint ${i} is aimed at cards ${entry.intended}`);
      });
    });
  });
  return () => last;
}

/** A team's cards that are still hidden, as a Hinter's page or a finished game knows them. */
export const hiddenOf = (game: GameView, team: Team): number[] =>
  game.map.flatMap((kind, card) => (kind === team && game.revealed[card] === null ? [card] : []));

/** How many cards the turn's team has opened in this turn. */
export const openedNow = (game: GameView): number => game.log.at(-1)?.reveals.length ?? 0;

/** The turn, the phase and the number of open cards: a move changes it, and nothing else. */
const moment = (game: GameView | undefined): string =>
  game ? `${game.turn}/${game.phase}/${game.revealed.filter((kind) => kind !== null).length}` : '';

/** Plays the game that `game` follows until it is over. */
export async function playToEnd(game: () => GameView | undefined, moves: Moves): Promise<void> {
  await expect.poll(() => moment(game()), { message: 'a game' }).not.toBe('');
  for (;;) {
    const now = game()!;
    if (now.phase === 'over') return;
    await moves[`${now.turn}/${now.phase}`]?.(now);
    await expect
      .poll(() => moment(game()), { message: `a move after ${moment(now)}`, timeout: MOVE_MS })
      .not.toBe(moment(now));
  }
}

/**
 * The end of a game on a phone. Every hint of a bot Hinter says which cards it was aimed at: as
 * many as its number, all of its own team. A person's hint says nothing. The history under the
 * board has a line for each, which begins with `aimedAt`.
 */
export async function expectAims(
  page: Page,
  game: GameView | undefined,
  botHinters: Team[],
  aimedAt: string,
): Promise<void> {
  expect(game?.phase).toBe('over');
  const { log, map } = game!;
  const byBots = log.filter((entry) => botHinters.includes(entry.team));
  expect(byBots.length, 'hints by bots').toBeGreaterThan(0);
  for (const entry of log) {
    const aims = entry.intended?.map((card) => map[card]);
    const expected = botHinters.includes(entry.team)
      ? Array<Team>(entry.count).fill(entry.team)
      : undefined;
    expect(aims, `${entry.team}’s hint ${entry.word}`).toEqual(expected);
  }
  const lines = page.getByTestId('phone-log').locator('li').filter({ hasText: aimedAt });
  await expect(lines).toHaveCount(byBots.length);
}
