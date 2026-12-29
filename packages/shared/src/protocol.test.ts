// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { createRoomRequest, ROOM_CODE_PATTERN, settingsPatch } from './protocol.ts';

describe('createRoomRequest', () => {
  it('trims the name', () => {
    expect(createRoomRequest.parse({ name: '  Ada  ', uiLang: 'en' }).name).toBe('Ada');
  });

  it('counts the name in code points', () => {
    const ok = (name: string) => createRoomRequest.safeParse({ name, uiLang: 'en' }).success;
    expect(ok('🦊'.repeat(16))).toBe(true);
    expect(ok('a'.repeat(17))).toBe(false);
    expect(ok('   ')).toBe(false);
  });

  it('rejects a bad language code', () => {
    expect(createRoomRequest.safeParse({ name: 'Ada', uiLang: 'english!' }).success).toBe(false);
  });

  it('takes a role and a level for practice with bots, or no practice at all (HN-ROOM-4)', () => {
    const parse = (practice?: unknown) =>
      createRoomRequest.safeParse({ name: 'Ada', uiLang: 'en', practice });
    expect(parse().data?.practice).toBeUndefined();
    const practice = { role: 'guesser', level: 'easy' };
    expect(parse(practice).data?.practice).toEqual(practice);
    for (const bad of [
      true,
      null,
      {},
      { role: 'hinter' },
      { level: 'easy' },
      { role: 'spectator', level: 'easy' },
      { role: 'hinter', level: 'expert' },
    ]) {
      expect(parse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });
});

describe('settingsPatch', () => {
  it('takes a word language that has a list, and no other', () => {
    const ok = (lang: string) => settingsPatch.safeParse({ lang }).success;
    expect(ok('en')).toBe(true);
    expect(ok('ru')).toBe(true);
    expect(ok('de')).toBe(true);
    expect(ok('ja')).toBe(true);
    expect(ok('yo')).toBe(true);
    expect(ok('xx')).toBe(false);
    expect(ok('pt-br')).toBe(false);
    expect(ok('RU')).toBe(false);
  });

  it('takes no themes or two different ones (HN-PLAY-9)', () => {
    const ok = (themes: unknown) => settingsPatch.safeParse({ themes }).success;
    expect(ok([])).toBe(true);
    expect(ok(['animals', 'plants'])).toBe(true);
    for (const bad of [['animals'], ['food', 'food'], ['animals', 'cars'], 'animals', null]) {
      expect(ok(bad), JSON.stringify(bad)).toBe(false);
    }
  });
});

describe('ROOM_CODE_PATTERN', () => {
  it('takes five consonants and nothing else', () => {
    expect(ROOM_CODE_PATTERN.test('BCDFG')).toBe(true);
    for (const bad of ['BCDF', 'BCDFGH', 'BCDFA', 'BCDFY', 'bcdfg']) {
      expect(ROOM_CODE_PATTERN.test(bad)).toBe(false);
    }
  });
});
