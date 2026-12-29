// SPDX-License-Identifier: AGPL-3.0-only

import { describe, expect, it } from 'vitest';
import { boardFromSearch, cleanCode, isTvPage, langFromSearch, roomFromSearch } from './link.ts';
import { clipName, loadName, saveName, validName } from './name.ts';
import type { KeyValueStore } from './session.ts';

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

describe('room code from a link or the keyboard', () => {
  it('reads ?room= and cleans it', () => {
    expect(roomFromSearch('?room=bcdfg')).toBe('BCDFG');
    expect(roomFromSearch('?x=1')).toBe('');
    expect(cleanCode(' bc-df g h ')).toBe('BCDFG');
  });

  it('reads a Board screen link', () => {
    expect(boardFromSearch('?room=BCDFG&view=board')).toBe(true);
    expect(boardFromSearch('?room=BCDFG')).toBe(false);
    expect(boardFromSearch('?room=BCDFG&view=other')).toBe(false);
  });

  it('knows the TV page, with or without the slash a static host adds', () => {
    expect(isTvPage('/hintuition/tv', '/hintuition/')).toBe(true);
    expect(isTvPage('/hintuition/tv/', '/hintuition/')).toBe(true);
    expect(isTvPage('/hintuition/tv/index.html', '/hintuition/')).toBe(true);
    expect(isTvPage('/hintuition/', '/hintuition/')).toBe(false);
    expect(isTvPage('/hintuition/tvx', '/hintuition/')).toBe(false);
    expect(isTvPage('/tv', '/hintuition/')).toBe(false);
  });
});

describe('language from a join link', () => {
  it('reads ?lang=, lower case, or nothing', () => {
    expect(langFromSearch('?room=BCDFG&lang=PL')).toBe('pl');
    expect(langFromSearch('?room=BCDFG')).toBe('');
  });
});

describe('display name', () => {
  it('clips by code points and refuses a blank one', () => {
    expect(clipName('🦊'.repeat(20))).toBe('🦊'.repeat(16));
    expect(validName('  Ada ')).toBe('Ada');
    expect(validName('   ')).toBeNull();
  });

  it('is remembered', () => {
    const store = memoryStore();
    expect(loadName(store)).toBe('');
    saveName('Ada', store);
    expect(loadName(store)).toBe('Ada');
  });
});
