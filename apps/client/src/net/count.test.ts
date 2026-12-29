// SPDX-License-Identifier: AGPL-3.0-only
import { statEvent } from '@hintuition/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { peopleWithBots, screenOf, sourceOf } from './count.ts';

type Marks = Pick<Storage, 'getItem' | 'setItem'>;

function tabStore(): Marks & { all: Map<string, string> } {
  const all = new Map<string, string>();
  return { all, getItem: (k) => all.get(k) ?? null, setItem: (k, v) => void all.set(k, v) };
}

const blocked: Marks = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

/** Loads the page in a tab, as far as the counter can see. What it sends lands in `sent`. */
async function load(
  page: {
    path?: string;
    referrer?: string;
    marks?: Marks;
    asks?: object;
    document?: object;
    beacon?: () => boolean;
  } = {},
) {
  const sent: unknown[] = [];
  const to = new Set<string>();
  const { pathname, search } = new URL(
    import.meta.env.BASE_URL + (page.path ?? ''),
    'https://www.oursharedcode.com',
  );
  vi.stubGlobal('window', {
    location: { pathname, search },
    screen: { width: 390, height: 844 },
  });
  // The i18n module writes the page's language on `documentElement`.
  vi.stubGlobal('document', {
    documentElement: {},
    referrer: page.referrer ?? '',
    ...page.document,
  });
  vi.stubGlobal('sessionStorage', page.marks ?? tabStore());
  vi.stubGlobal('navigator', {
    doNotTrack: null,
    sendBeacon: (url: string, body: string) => {
      if (page.beacon && !page.beacon()) return false;
      to.add(url);
      sent.push(statEvent.parse(JSON.parse(body)));
      return true;
    },
    ...page.asks,
  });
  vi.resetModules();
  const { countOpening, countStep } = await import('./count.ts');
  return { countOpening, countStep, sent, to };
}

afterEach(() => vi.unstubAllGlobals());

const VISIT = { e: 'visit', lang: 'en', from: 'direct', screen: 'phone' };

describe('sourceOf', () => {
  it('sorts the page that led here into a few kinds', () => {
    const kinds: Record<string, string[]> = {
      direct: [''],
      oursharedcode: ['https://www.oursharedcode.com/', 'https://oursharedcode.com/about/'],
      games: ['https://www.funny-family.oursharedcode.com/', 'https://funny37.oursharedcode.com/x'],
      search: [
        'https://www.google.com/',
        'https://www.google.co.uk/',
        'https://yandex.ru/search?text=a',
        'https://search.brave.com/',
        'https://www.qwant.com/',
      ],
      social: [
        'https://t.co/abc',
        'https://l.facebook.com/l.php',
        'https://web.telegram.org/',
        'https://m.youtube.com:443/watch',
      ],
      other: [
        'https://example.com/',
        'https://notgoogle.com/',
        'https://mybing.com/',
        'https://x.com.example.org/',
        'https://oursharedcode.com.example.org/',
        'android-app://com.example/',
      ],
    };
    for (const [kind, referrers] of Object.entries(kinds)) {
      for (const referrer of referrers) expect(sourceOf('', referrer), referrer).toBe(kind);
    }
  });

  it("knows a room's link by the address, whatever page it was on", () => {
    expect(sourceOf('?room=BCDFG', '')).toBe('invite');
    expect(sourceOf('?room=BCDFG&lang=ru', 'https://web.telegram.org/')).toBe('invite');
    expect(sourceOf('?lang=ru', '')).toBe('direct');
  });
});

describe('screenOf', () => {
  it('tells a phone, also a sideways one, from a larger screen', () => {
    expect(screenOf({ width: 430, height: 932 })).toBe('phone');
    expect(screenOf({ width: 932, height: 430 })).toBe('phone');
    expect(screenOf({ width: 820, height: 1180 })).toBe('larger');
  });
});

describe('the counter', () => {
  it('counts a visit once in a tab: a reload adds nothing, another tab does', async () => {
    const marks = tabStore();
    const first = await load({ marks });
    first.countOpening();
    first.countOpening();
    expect(first.sent).toEqual([VISIT]);
    expect([...first.to]).toEqual([expect.stringMatching(/^http.*\/stats$/)]);

    const reload = await load({ marks });
    reload.countOpening();
    expect(reload.sent).toEqual([]);

    const other = await load();
    other.countOpening();
    expect(other.sent).toEqual([VISIT]);
  });

  it('counts each later step once, also in a rematch and after a reload', async () => {
    const marks = tabStore();
    const { countOpening, countStep, sent } = await load({ marks });
    countOpening();
    countStep({ e: 'room', role: 'created' });
    countStep({ e: 'game', role: 'created' });
    countStep({ e: 'game', role: 'created' });
    countStep({ e: 'support' });
    countStep({ e: 'gift', way: 'kofi' });
    countStep({ e: 'gift', way: 'paypal' });
    expect(sent).toEqual([
      VISIT,
      { e: 'room', lang: 'en', role: 'created' },
      { e: 'game', lang: 'en', role: 'created' },
      { e: 'support', lang: 'en' },
      { e: 'gift', lang: 'en', way: 'kofi' },
    ]);
    expect([...marks.all]).toEqual([['hintuition.counted', 'visit,room,game,support,gift']]);

    const reload = await load({ marks });
    reload.countStep({ e: 'room', role: 'joined' });
    expect(reload.sent).toEqual([]);
  });

  it('counts games with bots once for each number of people, and Share once a button', async () => {
    const marks = tabStore();
    const { countOpening, countStep, sent } = await load({ marks });
    countOpening();
    countStep({ e: 'bots', people: 'one', level: 'easy' });
    countStep({ e: 'bots', people: 'one', level: 'hard' });
    countStep({ e: 'bots', people: 'several', level: 'hard' });
    countStep({ e: 'share', what: 'room' });
    countStep({ e: 'share', what: 'room' });
    countStep({ e: 'share', what: 'game' });
    countStep({ e: 'support', at: 'home' });
    countStep({ e: 'support', at: 'game' });
    expect(sent.slice(1)).toEqual([
      { e: 'bots', lang: 'en', people: 'one', level: 'easy' },
      { e: 'bots', lang: 'en', people: 'several', level: 'hard' },
      { e: 'share', lang: 'en', what: 'room' },
      { e: 'share', lang: 'en', what: 'game' },
      { e: 'support', lang: 'en', at: 'home' },
    ]);
    expect(marks.all.get('hintuition.counted')).toBe(
      'visit,bots-one,bots-several,share-room,share-game,support',
    );
  });

  it('counts each step of a player with bots once alone and once with others', async () => {
    const marks = tabStore();
    const { countOpening, countStep, sent } = await load({ marks });
    countOpening();
    // Two games alone, the first left and the second played to its end; then one with others.
    countStep({ e: 'withbots', people: 'one', did: 'started' });
    countStep({ e: 'withbots', people: 'one', did: 'left' });
    countStep({ e: 'withbots', people: 'one', did: 'started' });
    countStep({ e: 'withbots', people: 'one', did: 'finished' });
    countStep({ e: 'withbots', people: 'several', did: 'started' });
    expect(sent.slice(1)).toEqual([
      { e: 'withbots', lang: 'en', people: 'one', did: 'started' },
      { e: 'withbots', lang: 'en', people: 'one', did: 'left' },
      { e: 'withbots', lang: 'en', people: 'one', did: 'finished' },
      { e: 'withbots', lang: 'en', people: 'several', did: 'started' },
    ]);
    expect(marks.all.get('hintuition.counted')).toBe(
      'visit,withbots-one-started,withbots-one-left,withbots-one-finished,withbots-several-started',
    );
  });

  it('knows a game with bots, and how many people play in it', () => {
    const human = { kind: 'human' } as const;
    const bot = { kind: 'bot' } as const;
    expect(peopleWithBots([human, human, human, human])).toBeNull();
    expect(peopleWithBots([human, bot, bot, bot])).toBe('one');
    expect(peopleWithBots([human, human, bot, bot])).toBe('several');
  });

  it('counts a TV as a screen, not as a visitor with steps', async () => {
    for (const path of ['tv', 'tv/', '?room=BCDFG&view=board']) {
      const { countOpening, countStep, sent } = await load({ path });
      countOpening();
      countStep({ e: 'support' });
      expect(sent, path).toEqual([{ e: 'tv', lang: 'en' }]);
    }
  });

  it('never sends the room code or the page that led here', async () => {
    const { countOpening, sent } = await load({
      path: '?room=BCDFG&lang=en',
      referrer: 'https://chat.example.com/family/42',
    });
    countOpening();
    expect(sent).toEqual([{ ...VISIT, from: 'invite' }]);
  });

  it('sends and keeps nothing under Do Not Track or Global Privacy Control', async () => {
    for (const asks of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
      const marks = tabStore();
      const { countOpening, countStep, sent } = await load({ asks, marks });
      countOpening();
      countStep({ e: 'support' });
      expect(sent).toEqual([]);
      expect(marks.all.size).toBe(0);
    }
  });

  it('counts once per page where the browser keeps no marks', async () => {
    const { countOpening, countStep, sent } = await load({ marks: blocked });
    countOpening();
    countStep({ e: 'room', role: 'joined' });
    countOpening();
    countStep({ e: 'room', role: 'joined' });
    expect(sent).toHaveLength(2);
  });

  it('is silent where the browser cannot send, and tries again when it was busy', async () => {
    const old = await load({ asks: { sendBeacon: undefined } });
    expect(old.countOpening).not.toThrow();

    let busy = true;
    const { countOpening, sent } = await load({ beacon: () => !busy });
    countOpening();
    expect(sent).toEqual([]);
    busy = false;
    countOpening();
    expect(sent).toEqual([VISIT]);
  });

  it('waits until a page prepared ahead of time is shown', async () => {
    const page = {
      prerendering: true,
      shown: () => {},
      addEventListener: (_type: string, listener: () => void) => {
        page.shown = listener;
      },
    };
    const { countOpening, sent } = await load({ document: page });
    countOpening();
    expect(sent).toEqual([]);
    vi.stubGlobal('document', { referrer: '', prerendering: false });
    page.shown();
    expect(sent).toEqual([VISIT]);
  });
});
