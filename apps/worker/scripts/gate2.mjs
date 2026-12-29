// SPDX-License-Identifier: AGPL-3.0-only
//
// Gate 2: a full 4-player game against a running `wrangler dev` (port 5231, D-13), plus a Board
// screen. One Guesser drops mid-game and rejoins their seat. Every message a Guesser or the
// Board receives is checked for card kinds that are not yet revealed (HN-NET-2).
//
//   npm run dev -w worker      (in another terminal)
//   npm run gate2 -w worker    (API=http://host:port to point elsewhere)

import {
  checkNoLeak,
  checkServer,
  connect,
  createRoom,
  fail,
  newPlayer,
  openBoard,
  step,
} from './room-client.mjs';

/** Hint words that are on no stand-in card and inside none (HN-PLAY-5). */
const HINTS = ['zoo', 'quiz', 'yak', 'frog', 'jumbo', 'kiwi', 'tofu', 'vivid', 'oxygen', 'myth'];

async function main() {
  await checkServer();
  const created = await createRoom('blueHinter');
  const { code } = created;
  step(`room ${code} created`);

  const who = {
    blueHinter: { playerId: created.playerId, token: created.token },
    blueGuesser: newPlayer(),
    orangeHinter: newPlayer(),
    orangeGuesser: newPlayer(),
  };
  const seatOf = { blueHinter: 'blue', blueGuesser: 'blue', orangeHinter: 'orange' };
  const people = {};
  for (const [key, id] of Object.entries(who)) {
    const client = await connect(key, code, id);
    people[key] = client;
    const team = seatOf[key] ?? 'orange';
    client.send({ t: 'hello', name: key });
    client.send({ t: 'seat', team, role: key.endsWith('Hinter') ? 'hinter' : 'guesser' });
    await client.view((r) => r.seats.some((s) => s.playerId === id.playerId), `${key} seated`);
  }
  const board = await openBoard(code);
  step('4 players seated, 1 Board screen open');

  const guessersSeen = [];
  people.blueHinter.send({ t: 'start' });
  const started = await people.blueHinter.view((r) => r.game, 'the game');
  const map = started.game.map;
  step(`game started, ${started.game.turn} to play, ${map.length} cards`);

  let turns = 0;
  let dropped = false;
  let hintIndex = 0;
  for (;;) {
    const room = people.blueHinter.latest();
    const game = room.game;
    if (game.phase === 'over') break;
    if (++turns > 40) fail('the game did not end in 40 turns');
    const team = game.turn;

    // Mid-game, the orange Guesser's network drops and they come back with the same token.
    if (turns === 4 && !dropped) {
      dropped = true;
      guessersSeen.push(people.orangeGuesser);
      people.orangeGuesser.ws.close();
      const id = who.orangeGuesser.playerId;
      const online = (r) => r.seats.find((s) => s.playerId === id)?.connected;
      await people.blueHinter.view((r) => online(r) === false, 'the drop');
      people.orangeGuesser = await connect('orangeGuesser (rejoined)', code, who.orangeGuesser);
      const back = await people.orangeGuesser.view((r) => online(r) === true, 'the rejoin');
      const seat = back.seats.find((s) => s.playerId === id);
      if (seat.team !== 'orange' || seat.role !== 'guesser') fail('the rejoin lost the seat');
      if (!back.game || back.game.phase === 'over') fail('the rejoin got no running game');
      step(`turn ${turns}: orangeGuesser dropped and rejoined the orange Guesser seat`);
    }

    const hinter = people[`${team}Hinter`];
    const guesser = people[`${team}Guesser`];
    // A hint the board refuses is tried again with the next word. The hint is given when the log
    // has it: this Hinter's view can still show the turn before, which is in its guess phase too.
    for (;;) {
      if (hintIndex >= HINTS.length * 4) fail('every hint word was refused');
      const from = hinter.messages.length;
      hinter.send({ t: 'hint', word: HINTS[hintIndex++ % HINTS.length], count: 1 });
      const answer = await hinter.until(
        () =>
          hinter.messages.slice(from).find((m) => m.t === 'error') ??
          (hinter.latest().game.log.length > game.log.length ? 'ok' : undefined),
        'the hint',
      );
      if (answer === 'ok') break;
    }

    const revealed = game.revealed;
    const card = map.findIndex((kind, i) => kind === team && revealed[i] === null);
    guesser.send({ t: 'reveal', card });
    // The loop reads the blue Hinter's view, so it waits on that socket.
    const watch = people.blueHinter;
    const after = await watch.view((r) => r.game.revealed[card] !== null, 'the reveal');
    if (after.game.phase !== 'over') {
      guesser.send({ t: 'endTurn' });
      await watch.view((r) => r.game.turn !== team, 'the turn to pass');
    }
  }

  const end = people.blueHinter.latest().game;
  if (end.endReason !== 'all-found') fail(`the game ended by ${end.endReason}`);
  step(`game over after ${turns} turns: ${end.winner} found all its cards`);
  for (const client of [...Object.values(people), board]) {
    await client.view((r) => r.game?.phase === 'over', 'the end');
  }

  guessersSeen.push(people.blueGuesser, people.orangeGuesser, board);
  const views = guessersSeen.reduce((sum, client) => sum + checkNoLeak(client), 0);
  step(`leak check: ${views} in-game views to Guessers and the Board, no hidden card kind`);

  for (const client of [...Object.values(people), board]) client.ws.close(1000, 'done');
  console.log('Gate 2 passed.');
}

main().catch((error) => {
  console.error(`Gate 2 failed: ${error.message}`);
  process.exit(1);
});
