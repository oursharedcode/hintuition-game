// SPDX-License-Identifier: AGPL-3.0-only
//
// Makes the advertising clips as MP4 files in `tools/clips/dist`, which git ignores: a fresh build
// of the client, filmed with the browser of the e2e tests and put together by ffmpeg. Run it with
// `npm run make:clips -- <name>`, which makes `<name>-TV.mp4`; `--from 15 --to 20` films only those
// seconds, as `<name>-trial.mp4`.

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { CLIPS, FPS } from './clips.ts';
import { film, SITE, type Heard } from './film.ts';
import { BANGS_AT, BURSTS } from './fireworks.ts';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const OUT = fileURLToPath(new URL('../dist/', import.meta.url));
const CLIENT = `${OUT}client`;
const SOUNDS = `${ROOT}apps/client/public/christmas/`;
/** Browsers at work at the same time, and the most frames one of them films. */
const CREWS = 4;
const REEL = 130;

/** How loud a clip is, in LUFS: about as loud as the others in a phone's feed. */
const LOUDNESS = -15;

/** The game's own sounds, and soft ones made here: a key, a tap, and bells for everything else. */
const FILES = ['santa/voice.mp3', 'reindeer/voice.mp3', 'whistle.mp3', 'fireworks.mp3'];
const wave = (sec: number, ...parts: string[]) => `aevalsrc='${parts.join('+')}':d=${sec}:s=48000`;
/** A bell from a second on: its note, and a higher one that dies away sooner. */
const bell = (hz: number, at = 0, loud = 0.13): string => {
  const t = `(t-${at.toFixed(2)})`;
  const ring = `sin(2*PI*${hz}*${t})*exp(-4*${t})+0.3*sin(2*PI*${hz * 2.76}*${t})*exp(-10*${t})`;
  return `${loud}*gt(t,${at.toFixed(2)})*(${ring})`;
};
/**
 * For a quiet clip: where each bang was, bells run up a chord, four of them for a loud bang and two
 * for another. Together they are as loud as the bangs, so the rest of the clip is not changed.
 */
const PEAL = BURSTS.flatMap(({ at, size }, n) => {
  const chord = [784, 988, 1175, 1568, 1976];
  const top = 4 + (n % 2);
  const run = chord.slice(top - (size > 1 ? 4 : 2), top);
  return run.map((hz, i) => bell(hz, at - BANGS_AT + i * 0.07, 0.08));
});
const MADE: Record<string, string> = {
  key: wave(0.05, '0.10*(random(0)*2-1)*exp(-t*260)'),
  tap: wave(0.12, '0.22*sin(2*PI*620*t)*exp(-t*70)'),
  hint: wave(1.5, bell(784), bell(1175, 0.12)),
  right: wave(1.5, bell(988), bell(1319, 0.1)),
  win: wave(2.4, bell(784), bell(988, 0.11), bell(1175, 0.22), bell(1568, 0.33), bell(1976, 0.55)),
  bells: wave(2, bell(784), bell(988, 0.14), bell(1175, 0.28), bell(1568, 0.42)),
  peal: wave(7, ...PEAL),
};

/** Runs a program to its end and returns what it reported. */
function run(command: string, args: string[], env: Record<string, string> = {}): string {
  const done = spawnSync(command, args, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  if (done.status !== 0) {
    throw new Error(`${command} failed: ${done.error?.message ?? done.stderr.slice(-2000)}`);
  }
  return done.stderr;
}

/** Makes a sound so many dB louder, and holds its peaks under the top. */
const raised = (louder: number) => `volume=${louder}dB,alimiter=limit=0.8:level=0`;

function loudnessOf(file: string, louder: number): number {
  const filters = `${raised(louder)},ebur128=framelog=quiet`;
  const report = run('ffmpeg', ['-i', file, '-af', filters, '-f', 'null', '-']);
  return Number(/I:\s+(\S+) LUFS/.exec(report)![1]);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    from: { type: 'string' },
    to: { type: 'string' },
    'no-build': { type: 'boolean' },
    'keep-frames': { type: 'boolean' },
  },
});
const clips = CLIPS.filter((clip) => positionals.length === 0 || positionals.includes(clip.name));
if (clips.length === 0) {
  console.error(`There are: ${CLIPS.map((clip) => clip.name).join(' ')}`);
  process.exit(1);
}

// This is hard work for a laptop, so it gives way to whatever else runs there.
setPriority(constants.priority.PRIORITY_BELOW_NORMAL);
mkdirSync(OUT, { recursive: true });
if (!values['no-build']) {
  const vite = `${ROOT}node_modules/vite/bin/vite.js`;
  const args = [vite, 'build', 'apps/client', '--outDir', CLIENT, '--emptyOutDir'];
  run(process.execPath, args, { VITE_API_URL: SITE });
}

for (const clip of clips) {
  const began = Date.now();
  const whole = clip.scenes.reduce((sum, scene) => sum + scene.sec, 0);
  const from = Math.round(Number(values.from ?? 0) * FPS);
  const to = Math.round(Number(values.to ?? whole) * FPS);
  const dir = `${OUT}${clip.name}-frames`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);

  const heard: Heard[] = [];
  const reels: (() => Promise<void>)[] = [];
  let start = 0;
  for (const scene of clip.scenes) {
    const at = start;
    const opens = Math.round(at * FPS);
    const last = Math.min(to - opens, Math.round(scene.sec * FPS));
    for (let a = Math.max(0, from - opens); a < last; a += REEL) {
      const b = Math.min(a + REEL, last);
      reels.push(async () => {
        const sounds = await film(clip, scene, at, { from: a, to: b }, CLIENT, dir);
        for (const sound of sounds) {
          const frame = Math.round(sound.at * FPS);
          if (frame >= a && frame < b) heard.push({ ...sound, at: at + sound.at - from / FPS });
        }
      });
    }
    start += scene.sec;
  }
  // The longest run-ups first, so that no browser is left with one at the end.
  reels.reverse();
  await Promise.all(
    Array.from({ length: CREWS }, async () => {
      for (let reel = reels.shift(); reel; reel = reels.shift()) await reel();
    }),
  );

  const filmed = Date.now();

  heard.sort((a, b) => a.at - b.at);
  const played = heard.map(({ what }) => {
    if (MADE[what]) return String(what);
    const file = FILES.find((name) => name === what || statSync(SOUNDS + name).size === what);
    if (!file) throw new Error(`No sound ${what}`);
    return clip.quiet && file === 'fireworks.mp3' ? 'peal' : file;
  });
  const sources = played.flatMap((name) =>
    MADE[name] ? ['-f', 'lavfi', '-i', MADE[name]] : ['-i', SOUNDS + name],
  );
  const sec = (to - from) / FPS;
  const placed = heard.map(
    ({ at }, i) =>
      `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(at * 1000)}:all=1[s${i}]`,
  );
  const mix = `[0:a]${heard.map((_, i) => `[s${i}]`).join('')}amix=inputs=${heard.length + 1}:normalize=0:duration=first[mix]`;
  const sound = `${dir}/sound.wav`;
  run('ffmpeg', [
    ...['-y', '-v', 'error', '-f', 'lavfi', '-t', String(sec), '-i', 'anullsrc=r=48000:cl=stereo'],
    ...[...sources, '-filter_complex', [...placed, mix].join(';')],
    ...['-map', '[mix]', '-c:a', 'pcm_f32le', sound],
  ]);
  // Holding the peaks takes some of it back, so it is measured again. Never more than four times
  // louder: a trial may have nothing but a tap in it.
  let louder = 0;
  for (let pass = 0; pass < 3; pass++) {
    louder = Math.min(12, louder + LOUDNESS - loudnessOf(sound, louder));
  }
  // A whole clip says in its name that the TV is in it (owner): the clips made before that scene,
  // which have the bare name, are kept beside it.
  const file = `${OUT}${clip.name}-${values.from || values.to ? 'trial' : 'TV'}.mp4`;
  run('ffmpeg', [
    ...['-y', '-v', 'error', '-framerate', String(FPS), '-start_number', String(from)],
    ...['-i', `${dir}/%04d.jpg`, '-i', sound, '-vf'],
    'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-af',
    `${raised(louder)},afade=t=out:st=${Math.max(0, sec - 0.5)}:d=0.5`,
    ...[
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '17',
      '-x264-params',
      'aq-mode=3',
      '-t',
      String(sec),
    ],
    ...['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'],
    ...['-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', file],
  ]);
  if (!values['keep-frames']) rmSync(dir, { recursive: true });
  const took = [filmed - began, Date.now() - filmed].map((ms) => `${Math.round(ms / 1000)} s`);
  console.log(
    `${file}: ${sec} s, ${heard.length} sounds; filmed in ${took[0]}, put together in ${took[1]}`,
  );
  console.log(heard.map(({ at }, i) => `${at.toFixed(2)} ${played[i]}`).join(' | '));
}
