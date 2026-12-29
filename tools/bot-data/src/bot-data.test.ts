// SPDX-License-Identifier: AGPL-3.0-only
//
// The bots' word data is whole and fits today's cards (T-6.1). build.py is run by hand, so when the
// cards or a list of words decided by hand change, this is what says that it must run again.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WORD_LISTS } from '../../../apps/worker/src/words/index.ts';

const DATA = new URL('../../../apps/worker/assets/bot/', import.meta.url);
const LANGS = readdirSync(DATA, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name as keyof typeof WORD_LISTS);
const AGAIN = 'the data is out of date: run tools/bot-data/build.py again';

// The closest card to some of the names. A name with the numbers of another word would show here.
const MEANT: Partial<Record<keyof typeof WORD_LISTS, Record<string, string>>> = {
  en: {
    texas: 'cowboy',
    titanic: 'iceberg',
    everest: 'mountain',
    sahara: 'camel',
    mozart: 'violin',
    dracula: 'vampire',
    pinocchio: 'puppet',
  },
};

it('there is bot data for English', () => {
  expect(LANGS).toContain('en');
});

describe.each(LANGS)('the bot data for %s', (lang) => {
  const read = (name: string) => readFileSync(new URL(`${lang}/${name}`, DATA));
  const lines = (name: string) => read(name).toString().trimEnd().split('\n');
  const manifest = JSON.parse(read('manifest.json').toString());
  const { cards, dimension, neighbours } = manifest;

  const vocab = lines('vocab.txt');
  const unsaid = new Set(lines('unsaid.txt'));
  const vectors = new Int8Array(new Uint8Array(read('vectors.i8')).buffer);
  const table = new Uint8Array(read('neighbours.bin')).buffer;
  const cardIds = new Uint16Array(table, 0, cards);
  const ids = new Uint16Array(table, 2 * cards, cards * neighbours);
  const sims = new Int8Array(table, 2 * cards + 2 * cards * neighbours);

  it('is whole', () => {
    for (const [name, sum] of Object.entries(manifest.sha256)) {
      expect(createHash('sha256').update(read(name)).digest('hex'), name).toBe(sum);
    }
    expect(vocab).toHaveLength(manifest.words);
    expect(new Set(vocab).size).toBe(manifest.words);
    expect(unsaid.size).toBe(manifest.unsaid);
    expect(vectors.length).toBe(manifest.words * dimension);
    expect(sims.length).toBe(cards * neighbours);
  });

  it('has a list of close words for each card, and for nothing else', () => {
    const known = [...cardIds].map((id) => vocab[id]);
    expect(known.sort(), AGAIN).toEqual([...WORD_LISTS[lang].words].sort());
  });

  it('follows the words decided by hand', () => {
    const file = readFileSync(new URL(`../${lang}.words.txt`, import.meta.url), 'utf8');
    const all = new Set(vocab);
    const does = (word: string) => (unsaid.has(word) ? 'hear' : all.has(word) ? 'say' : 'drop');
    const names: string[] = [];
    for (const group of file.split('\n\n').slice(1)) {
      const [title, ...rows] = group.split('\n');
      const words = rows.join(' ').trim().split(/\s+/);
      const decision = title.split(':')[0];
      if (decision === 'name') {
        names.push(...words.map((word) => word.toLowerCase()));
      } else {
        const wrong = words.filter((word) => does(word) !== decision);
        expect(wrong, `${title}: ${AGAIN}`).toEqual([]);
      }
    }
    expect(vocab.slice(vocab.length - manifest.names).sort(), AGAIN).toEqual(names.sort());
    expect(names.filter((name) => does(name) !== 'hear')).toEqual([]);
  });

  it('hears a name as a person means it', () => {
    const closest = (name: string) => {
      const from = vocab.indexOf(name) * dimension;
      const own = vectors.subarray(from, from + dimension);
      const dot = (card: number) =>
        own.reduce((sum, x, i) => sum + x * vectors[card * dimension + i], 0);
      return vocab[[...cardIds].sort((a, b) => dot(b) - dot(a))[0]];
    };
    const meant = MEANT[lang] ?? {};
    const heard = Object.keys(meant).map((name) => [name, closest(name)]);
    expect(Object.fromEntries(heard)).toEqual(meant);
  });

  it('never lets a bot say a word that it should only understand', () => {
    expect([...new Set(ids)].map((id) => vocab[id]).filter((word) => unsaid.has(word))).toEqual([]);
  });

  it('lists the words that are really the closest, the closest first', () => {
    const said = [...vocab.keys()].filter((id) => !unsaid.has(vocab[id]));
    // Every tenth card, worked out again from the vectors: all of them would take seconds.
    for (let card = 0; card < cards; card += 10) {
      const dots = new Float64Array(vocab.length);
      for (const id of said) {
        for (let i = 0; i < dimension; i++) {
          dots[id] += vectors[cardIds[card] * dimension + i] * vectors[id * dimension + i];
        }
      }
      const best = [...said].sort((a, b) => dots[b] - dots[a] || a - b).slice(0, neighbours);
      const from = card * neighbours;
      expect([...ids.subarray(from, from + neighbours)]).toEqual(best);
      expect([...sims.subarray(from, from + neighbours)]).toEqual(
        best.map((id) => Math.min(127, Math.round(dots[id] / 127))),
      );
    }
  });
});
