// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { UI_LANGS } from './languages.ts';
import { statEvent, statKey, type StatEvent } from './stats.ts';

describe('statEvent', () => {
  it('takes each step with its labels', () => {
    const events: [StatEvent, string][] = [
      [{ e: 'visit', lang: 'en', from: 'direct', screen: 'phone' }, 'visit|en|direct|phone'],
      [{ e: 'tv', lang: 'he' }, 'tv|he'],
      [{ e: 'room', lang: 'pt-br', role: 'created' }, 'room|pt-br|created'],
      [{ e: 'game', lang: 'ru', role: 'joined' }, 'game|ru|joined'],
      [{ e: 'support', lang: 'uk', at: 'over' }, 'support|uk|over'],
      // A tab opened before the screen was counted (D-41).
      [{ e: 'support', lang: 'uk' }, 'support|uk'],
      [{ e: 'bots', lang: 'en', people: 'one', level: 'hard' }, 'bots|en|one|hard'],
      [{ e: 'withbots', lang: 'en', people: 'several', did: 'left' }, 'withbots|en|several|left'],
      [{ e: 'share', lang: 'fa', what: 'room' }, 'share|fa|room'],
      [{ e: 'gift', lang: 'es-419', way: 'kofi' }, 'gift|es-419|kofi'],
    ];
    for (const [event, key] of events) {
      expect(statEvent.parse(event)).toEqual(event);
      expect(statKey(event)).toBe(key);
    }
  });

  it('takes every interface language, and no other', () => {
    const ok = (lang: string) => statEvent.safeParse({ e: 'tv', lang }).success;
    for (const { code } of UI_LANGS) expect(ok(code), code).toBe(true);
    for (const bad of ['', 'xx', 'EN', 'pt-BR', 'en|direct']) expect(ok(bad), bad).toBe(false);
  });

  it('refuses a label that is missing, unknown or not ours', () => {
    const visit = { e: 'visit', lang: 'en', from: 'direct', screen: 'phone' };
    const bad: unknown[] = [
      { ...visit, from: 'https://example.com/a-page' },
      { ...visit, screen: '390x844' },
      { ...visit, screen: undefined },
      { ...visit, room: 'BCDFG' },
      { ...visit, name: 'Ada' },
      { e: 'room', lang: 'en', role: 'host' },
      { e: 'gift', lang: 'en', way: 'cash' },
      { e: 'win', lang: 'en' },
      { e: 'support', lang: 'en', at: 'tv' },
      { e: 'bots', lang: 'en', people: 'none', level: 'easy' },
      { e: 'bots', lang: 'en', people: 'one', level: 'expert' },
      { e: 'bots', lang: 'en', people: 'one' },
      { e: 'withbots', lang: 'en', people: 'one', did: 'won' },
      { e: 'withbots', lang: 'en', did: 'started' },
      { e: 'share', lang: 'en', what: 'page' },
      { lang: 'en' },
      [visit],
      'visit',
      null,
    ];
    for (const value of bad) {
      expect(statEvent.safeParse(value).success, JSON.stringify(value)).toBe(false);
    }
  });
});
