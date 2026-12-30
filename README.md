# Hintuition

A team word-hint party game for phones: two teams, a grid of word cards, and one Hinter per team
who may say only one word and a number. A TV can show the board, and any seat can be a bot. It
speaks 23 languages. In Russian the game is called «НАМЁКИ», in Ukrainian «НАТЯКУЇЦІЯ» and in
Hebrew «אינטואיציה».

**Play it: [www.oursharedcode.com/hintuition](https://www.oursharedcode.com/hintuition/)**

## Run it

```sh
npm install
npm run dev      # client http://localhost:5230/hintuition/ · room server http://127.0.0.1:5231
npm run check    # lint, format, typecheck, tests and the repo's own checks
npm run e2e      # browser tests; the first time, run `npx playwright install chromium`
npm run build    # client build into apps/client/dist; it needs VITE_API_URL, the room server's address
```

The room server needs `apps/worker/.dev.vars` (not committed) with two lines: `IP_SALT=` followed
by any long random text, and `STATS_PASSWORD=` followed by the password that the local stats page
(`/hintuition/stats/`) asks for. The browser tests read that password from the file.

## Layout

| Path | What |
|---|---|
| `apps/client` | React + Vite + Tailwind page, and the plain page of visitor counts (`stats/`) |
| `apps/worker` | Cloudflare Worker, the per-room Durable Object and the visitor counter |
| `packages/shared` | rules engine, protocol, bots (shared by both) |
| `e2e` | browser tests, and the pictures of How to play |
| `tools` | the bots' word data and simulator, review sheets and video clips |
| `scripts` | repo checks and small makers |

Comments name the project's own notes by number, such as D-19 or HN-IP-6. Those notes are not
public.

## Licence

The code is under [AGPL-3.0-only](LICENSE). The bots' word data, in `apps/worker/assets/bot`, is
made from the fastText word vectors and is under CC BY-SA 3.0: see its
[sources](apps/worker/assets/bot/SOURCES.md). The card words were chosen with the help of the
[sources named here](apps/worker/src/words/SOURCES.md).

The logos and the tab icon drawn from them, the pictures of Santa and the reindeer and their two
voices, and the two pictures and two recordings of the Hinter's nudge are the author's own and are
not under the AGPL: all rights reserved. They are in `apps/client/public/logo`, in `preview.png`,
`icon.svg` and `icon.png` of `apps/client/public`, in the `santa` and `reindeer` folders of
`apps/client/public/christmas`, and, in `apps/client/public/sound`, `table01.webp`, `table02.webp`,
`ne_dumay_higher.mp3` and `vremya_higher.mp3`. The other two recordings in that folder are said by
"Irina", a Russian voice of Windows.
