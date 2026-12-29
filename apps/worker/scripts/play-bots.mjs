// SPDX-License-Identifier: AGPL-3.0-only
//
// Whole games with bots against a running `wrangler dev` (port 5231, D-13), at the bots' own
// speed. Three rooms play at once: one person who guesses, one person who gives hints, and two
// people against two bots. It checks that nobody is sent a secret before the end, that the bots
// keep to their waits (HN-BOT-5), and that nobody can fetch their word data (design §11).
//
//   npm run dev -w worker          (in another terminal)
//   npm run play:bots -w worker    (one to two minutes; API=http://host:port to point elsewhere)

import {
  API,
  checkNoLeak,
  checkServer,
  connect,
  createRoom,
  fail,
  newPlayer,
  openBoard,
  step,
} from './room-client.mjs';

const ROOMS = [
  { title: 'one person guesses', people: ['blue guesser'], settings: {} },
  { title: 'one person gives hints', people: ['blue hinter'], settings: { botLevel: 'easy' } },
  {
    title: 'two people against two bots',
    people: ['blue hinter', 'blue guesser'],
    settings: { board: '5x5', botLevel: 'hard' },
  },
];
const SEATS = ['blue hinter', 'blue guesser', 'orange hinter', 'orange guesser'];
/** What a person says, in this order. The first one is no word, so no bot knows it. */
const HINTS = ['zzyzx', 'zoo', 'quiz', 'frog', 'jumbo', 'kiwi', 'tofu', 'vivid', 'oxygen'];

/** The shortest and the longest wait of a bot before each move, in ms. */
const WAITS = { hint: [2000, 4000], 'first card': [3000, 4000], 'next card': [1000, 2000] };
/** How much a wait may seem shorter or longer from here than it is on the server. */
const EARLY_MS = 100;
const LATE_MS = 1000;
/** Longer than any turn of two bots. */
const TURN_MS = 60_000;

const BOT_FILES = [
  'SOURCES.md',
  ...['manifest.json', 'vocab.txt', 'unsaid.txt', 'vectors.i8', 'neighbours.bin'].map(
    (name) => `en/${name}`,
  ),
];

async function checkFilesAreClosed() {
  for (const name of BOT_FILES) {
    const { status } = await fetch(`${API}/bot/${name}`);
    if (status !== 404) fail(`/bot/${name} answers ${status}, not 404`);
  }
  step(`the bots' ${BOT_FILES.length} files answer 404 by address`);
}

const seatOf = (seat) => {
  const [team, role] = seat.split(' ');
  return { team, role };
};

/** Whose move it is, or undefined when the game is over. */
const toMove = ({ turn, phase }) =>
  phase === 'over' ? undefined : `${turn} ${phase === 'hint' ? 'hinter' : 'guesser'}`;

/**
 * Gives the first of `words` that the board allows, and moves the words it used to the end.
 * Returns whether the server let it through without a warning.
 */
async function giveHint(client, words) {
  const said = client.latest().game.log.length;
  const given = (m) => m.t === 'state' && m.room.game.log.length > said;
  for (let tries = 0; tries < words.length; tries++) {
    const word = words.shift();
    words.push(word);
    const hint = { t: 'hint', word, count: 2 };
    const from = client.messages.length;
    const next = (test) => client.until(() => client.messages.slice(from).find(test), 'the hint');
    client.send(hint);
    const answer = await next((m) => given(m) || m.t !== 'state');
    if (answer.t === 'error') continue;
    if (answer.t === 'hintWarning') {
      client.send({ ...hint, force: true });
      await next(given);
    }
    return answer.t === 'state';
  }
  return fail('every hint word was refused');
}

/** Opens one card, one of the team's own if `map` shows them, and then ends the turn. */
async function openCard(client, map) {
  const { turn, revealed } = client.latest().game;
  const hidden = revealed.flatMap((kind, i) => (kind === null ? [i] : []));
  const card =
    hidden.find((i) => map?.[i] === turn) ?? hidden[Math.floor(Math.random() * hidden.length)];
  client.send({ t: 'reveal', card });
  const { game } = await client.view((r) => r.game.revealed[card] !== null, 'the card');
  if (toMove(game) !== `${turn} guesser`) return;
  client.send({ t: 'endTurn' });
  await client.view((r) => toMove(r.game) !== `${turn} guesser`, 'the turn to pass');
}

/** The bots' waits in a game, by kind of move, as a Board screen saw them. */
function botWaits(board, people) {
  const waits = { hint: [], 'first card': [], 'next card': [] };
  let last;
  board.messages.forEach((message, i) => {
    const game = message.t === 'state' ? message.room.game : undefined;
    if (!game) return;
    const seen = JSON.stringify(game);
    if (seen === last?.seen) return;
    const at = board.times[i];
    if (last && !people.includes(toMove(last.game))) {
      const { phase, log } = last.game;
      const kind =
        phase === 'hint' ? 'hint' : log.at(-1).reveals.length ? 'next card' : 'first card';
      waits[kind].push(at - last.at);
    }
    last = { seen, game, at };
  });
  return waits;
}

async function play({ title, people, settings }) {
  const created = await createRoom(people[0]);
  const { code } = created;
  const clients = {};
  for (const seat of people) {
    const who = seat === people[0] ? created : newPlayer();
    const client = await connect(`${title}: ${seat}`, code, who);
    client.send({ t: 'hello', name: seat });
    client.send({ t: 'seat', ...seatOf(seat) });
    await client.view((r) => r.seats.some((s) => s.playerId === who.playerId), 'a seat');
    clients[seat] = client;
  }
  const board = await openBoard(code);
  const host = clients[people[0]];
  host.send({ t: 'settings', settings });
  for (const seat of SEATS.filter((s) => !people.includes(s))) {
    host.send({ t: 'addBot', ...seatOf(seat) });
  }
  host.send({ t: 'start' });
  const from = performance.now();

  let unknown = 0;
  const words = [...HINTS];
  await Promise.all(
    people.map(async (seat) => {
      const client = clients[seat];
      for (;;) {
        const mine = ({ game }) => game && [seat, undefined].includes(toMove(game));
        const { game } = await client.view(mine, 'their turn', TURN_MS);
        if (toMove(game) === undefined) return;
        if (seat.endsWith('guesser')) {
          // Two people talk to each other, so this one knows what the Hinter meant.
          await openCard(client, clients['blue hinter']?.latest().game.map);
        } else if (!(await giveHint(client, words))) {
          unknown++;
        }
      }
    }),
  );
  const { game } = await board.view((r) => r.game?.phase === 'over', 'the end');
  const seconds = Math.round((performance.now() - from) / 1000);

  // The end shows what each hint of a bot meant (HN-BOT-8).
  for (const { team, word, count, intended } of game.log) {
    const right = people.includes(`${team} hinter`) ? undefined : count;
    if (intended?.length !== right) fail(`${title}: wrong cards for the ${team} hint ${word}`);
  }
  // A bot partner is asked about each word (HN-BOT-7); two people are not.
  const asks = people.includes('blue hinter') && !people.includes('blue guesser');
  const hints = game.log.filter(({ team }) => people.includes(`${team} hinter`)).length;
  if (hints > 0 && asks !== unknown > 0) fail(`${title}: ${unknown} warnings about unknown words`);

  let views = checkNoLeak(board);
  for (const seat of people)
    views += checkNoLeak(clients[seat], { hinter: seat.endsWith('hinter') });
  const waits = botWaits(board, people);
  for (const client of [...Object.values(clients), board]) client.ws.close(1000, 'done');
  const end = `${game.winner} won in ${seconds} s (${game.endReason}, ${game.log.length} hints)`;
  step(`${title}: ${end}; ${views} in-game views, no secret; ${unknown} unknown words`);
  return waits;
}

async function main() {
  await checkServer();
  await checkFilesAreClosed();
  const games = await Promise.all(ROOMS.map(play));
  for (const [kind, [shortest, longest]] of Object.entries(WAITS)) {
    const waits = games.flatMap((waitsOf) => waitsOf[kind]);
    if (waits.length === 0) fail(`no bot made this move: ${kind}`);
    const [min, max] = [Math.min(...waits), Math.max(...waits)].map(Math.round);
    step(`${kind}: ${waits.length} bot moves, after ${min} to ${max} ms`);
    if (min < shortest - EARLY_MS || max > longest + LATE_MS) {
      fail(`the wait must be ${shortest} to ${longest} ms`);
    }
  }
  console.log('The games with bots passed.');
}

main().catch((error) => {
  console.error(`The games with bots failed: ${error.message}`);
  process.exit(1);
});
