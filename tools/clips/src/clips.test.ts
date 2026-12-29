// SPDX-License-Identifier: AGPL-3.0-only
//
// A clip is a promise about the game: its words are in the language's list, its hint is a legal
// one, and the cards that are tapped win the round. Here that is played without a browser.

import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import { wordList } from '../../../apps/worker/src/words/index.ts';
import { CLIP_SEC, CLIPS, FPS, moved, TV_SEC } from './clips.ts';
import { qrOf } from './stage.ts';

/** What a QR code says, read by a decoder that is not from the library that drew it. */
function read({ size, path }: ReturnType<typeof qrOf>): string | undefined {
  const width = size * 6;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
  for (const [, x, y] of path.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
    for (let i = 0; i < 36; i++) {
      const at = (Number(y) * 6 + Math.floor(i / 6)) * width + Number(x) * 6 + (i % 6);
      pixels.fill(0, at * 4, at * 4 + 3);
    }
  }
  return jsQR(pixels, width, width)?.data;
}

describe('the clips', () => {
  it('each have a name of their own', () => {
    expect(new Set(CLIPS.map((clip) => clip.name)).size).toBe(CLIPS.length);
  });

  it('have bells in place of bangs in Ukrainian, and only there', () => {
    const quiet = CLIPS.filter((clip) => clip.quiet).map((clip) => clip.name);
    expect(quiet).toEqual(['uk-christmas', 'uk-everyday']);
  });

  it('greet the New Year in Hebrew with no Santa: the round of every day, under another title', () => {
    const named = (name: string) => CLIPS.find((clip) => clip.name === name)!;
    const [plain, feast] = [named('he-everyday'), named('he-new-year')];
    // Santa comes with the room's Christmas setting, and with nothing else.
    expect(feast.room.settings.christmas).toBe(false);
    expect(feast.scenes).toEqual(plain.scenes);
    expect(feast.title.labels).not.toEqual(plain.title.labels);
    expect(feast.closing.greeting).not.toBe(plain.closing.greeting);
  });
});

describe.each(CLIPS)('the $name clip', (clip) => {
  const sceneOf = (name: string) => clip.scenes.find((scene) => scene.name === name)!;
  const hinter = sceneOf('hinter');
  const guesser = sceneOf('guesser');

  it('is 29 seconds long, and each scene is a whole number of frames', () => {
    expect(CLIP_SEC).toBe(29);
    const frames = clip.scenes.map((scene) => scene.sec * FPS);
    expect(frames.reduce((sum, n) => sum + n, 0)).toBeCloseTo(CLIP_SEC * FPS);
    for (const n of frames) expect(n).toBeCloseTo(Math.round(n));
  });

  it('shows the TV for four seconds, between the two phones, with the Hinter’s hint on it', () => {
    expect(clip.scenes.map((scene) => scene.name)).toEqual([
      'intro',
      'hinter',
      'tv',
      'guesser',
      'end',
    ]);
    const tv = sceneOf('tv');
    expect(tv.sec).toBe(TV_SEC);
    expect(TV_SEC).toBe(4);
    // A Board screen is no player's: it gets no map, and nothing is tapped on it.
    expect(tv.player).toBeUndefined();
    const typed = hinter.steps.find((step) => 'type' in step)!;
    const shown = tv.steps.map((step) => ('player' in step ? step.move : step));
    expect(shown).toEqual([{ t: 'hint', word: typed.type, count: 2 }]);
    // The hint is up before the TV comes, and one line of text is over it all the while.
    expect(tv.steps[0]!.at).toBeGreaterThanOrEqual(-tv.before!);
    expect(tv.steps[0]!.at).toBeLessThan(0);
    expect(tv.captions).toEqual([{ from: 0, to: TV_SEC, text: expect.any(String) as string }]);
  });

  it('has cards from the word list of its language, each once', () => {
    const { words } = clip.room.game!;
    const list = new Set(wordList(clip.lang).words);
    expect(words.filter((word) => !list.has(word))).toEqual([]);
    expect(new Set(words).size).toBe(words.length);
  });

  it('wins the round with the hint the Hinter types and the cards the Guessers tap', () => {
    const typed = hinter.steps.find((step) => 'type' in step)!;
    const given = guesser.steps.flatMap((step) =>
      'player' in step && step.move.t === 'hint' ? [step.move] : [],
    );
    // The two phones show the same hint.
    expect(given.map((hint) => hint.word)).toEqual([typed.type]);
    let room = moved(clip.room, hinter.player!, given[0]!);
    for (const step of guesser.steps) {
      // A teammate marks each card just before the phone's own player opens it.
      if (!('player' in step) || step.move.t !== 'suggest') continue;
      expect(room.game!.winner).toBeUndefined();
      room = moved(room, guesser.player!, { t: 'reveal', card: step.move.card });
    }
    expect(room.game!.winner).toBe('blue');
  });

  it('ends with a QR code that opens the address written under it', () => {
    const { address, link } = clip.closing;
    expect(read(qrOf(link))).toBe(link);
    expect(link).toBe(`https://www.${address}/`);
  });

  it('has its fireworks in the dark of one scene, late in the clip, and cheers there', () => {
    const [night, ...more] = clip.scenes.filter((scene) => scene.night);
    expect(more).toEqual([]);
    expect(clip.scenes.indexOf(night!)).toBeGreaterThanOrEqual(2);
    const cheers = night!.captions.filter((c) => c.shout).map((c) => c.text);
    // The game's own are for Christmas alone; without it they are not on the phone.
    expect(Boolean(night!.player)).toBe(clip.room.settings.christmas);
    if (!night!.player) cheers.push(clip.closing.greeting);
    expect(cheers).toHaveLength(1);
  });

  it('shows one caption at a time, inside its scene', () => {
    for (const { captions, sec } of clip.scenes) {
      captions.forEach(({ from, to }, i) => {
        expect(to).toBeGreaterThan(from);
        expect(to).toBeLessThanOrEqual(captions[i + 1]?.from ?? sec);
      });
    }
  });
});
