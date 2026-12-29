// SPDX-License-Identifier: AGPL-3.0-only

import { describe, expect, it } from 'vitest';
import { canShare, shareLink, type ShareData, type ShareHost } from './share.ts';

const DATA: ShareData = {
  title: 'Hintuition',
  text: 'Hintuition · Room BCDFG',
  url: 'https://example.test/hintuition/?room=BCDFG',
};

/** A browser that notes what it was asked to share or copy. */
function browser(parts: { sheet?: 'opens' | 'closed' | 'fails'; clipboard?: 'takes' | 'refuses' }) {
  const shared: ShareData[] = [];
  const copied: string[] = [];
  const host: ShareHost = {};
  if (parts.sheet) {
    host.share = (data) => {
      shared.push(data);
      if (parts.sheet === 'closed') return Promise.reject(new DOMException('', 'AbortError'));
      if (parts.sheet === 'fails') return Promise.reject(new DOMException('', 'NotAllowedError'));
      return Promise.resolve();
    };
  }
  if (parts.clipboard) {
    host.clipboard = {
      writeText: (text) => {
        if (parts.clipboard === 'refuses') return Promise.reject(new Error('refused'));
        copied.push(text);
        return Promise.resolve();
      },
    };
  }
  return { host, shared, copied };
}

describe('shareLink', () => {
  it('opens the share sheet with the whole message, and copies nothing', async () => {
    const phone = browser({ sheet: 'opens', clipboard: 'takes' });
    expect(canShare(phone.host)).toBe(true);
    expect(await shareLink(phone.host, DATA)).toBe('shared');
    expect(phone.shared).toEqual([DATA]);
    expect(phone.copied).toEqual([]);
  });

  it('copies the link alone where there is no share sheet', async () => {
    const laptop = browser({ clipboard: 'takes' });
    expect(canShare(laptop.host)).toBe(false);
    expect(await shareLink(laptop.host, DATA)).toBe('copied');
    expect(laptop.copied).toEqual([DATA.url]);
  });

  it('sends nothing when the person closes the sheet', async () => {
    const phone = browser({ sheet: 'closed', clipboard: 'takes' });
    expect(await shareLink(phone.host, DATA)).toBe('none');
    expect(phone.copied).toEqual([]);
  });

  it('copies the link when the sheet fails for another reason', async () => {
    const phone = browser({ sheet: 'fails', clipboard: 'takes' });
    expect(await shareLink(phone.host, DATA)).toBe('copied');
    expect(phone.copied).toEqual([DATA.url]);
  });

  it('says so when the link went nowhere', async () => {
    expect(await shareLink(browser({ clipboard: 'refuses' }).host, DATA)).toBe('none');
    expect(await shareLink(browser({}).host, DATA)).toBe('none');
    expect(await shareLink(browser({ sheet: 'fails' }).host, DATA)).toBe('none');
  });
});
