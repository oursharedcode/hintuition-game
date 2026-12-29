// SPDX-License-Identifier: AGPL-3.0-only
//
// Sending a link to somebody (D-40): through the device's own share sheet where the browser has
// one, and onto the clipboard where it has none.

export interface ShareData {
  title: string;
  text: string;
  url: string;
}

/** The parts of `navigator` that sharing uses; a test passes its own. */
export interface ShareHost {
  share?: (data: ShareData) => Promise<void>;
  clipboard?: { writeText: (text: string) => Promise<void> };
}

/** What became of the link: `'none'` when it went nowhere. */
export type Shared = 'shared' | 'copied' | 'none';

/** Whether this browser has a share sheet to open. */
export const canShare = (host: ShareHost): boolean => typeof host.share === 'function';

const closedByPerson = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError';

/**
 * Opens the share sheet with the link. A browser without a sheet, or one whose sheet fails, gets
 * the link on its clipboard instead. A person who closes the sheet has chosen to send nothing,
 * so nothing is copied either. A page with no clipboard, as on a plain-http address, sends none.
 */
export async function shareLink(host: ShareHost, data: ShareData): Promise<Shared> {
  if (canShare(host)) {
    try {
      await host.share?.(data);
      return 'shared';
    } catch (error) {
      if (closedByPerson(error)) return 'none';
    }
  }
  try {
    if (!host.clipboard) return 'none';
    await host.clipboard.writeText(data.url);
    return 'copied';
  } catch {
    return 'none';
  }
}
