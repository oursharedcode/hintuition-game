// SPDX-License-Identifier: AGPL-3.0-only
//
// How others get in: the code, the join link and its QR code (HN-ROOM-1), and a Share button
// that sends the link through the phone's share sheet (D-40). On a Board screen it is large, to
// scan from across the room, and has no buttons (HN-UI-6); its sizes there are shares of the
// TV's screen (`.tv`), and the QR code is three fifths of the screen's height.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { joinLink } from '../net/lobby.ts';
import { canShare } from '../net/share.ts';
import { JoinedDots, ShareButton } from './ShareButton.tsx';
import { BUTTON } from './styles.ts';

export function JoinBox({ code, large = false }: { code: string; large?: boolean }) {
  const { t, i18n } = useTranslation();
  const [copied, setCopied] = useState(false);
  const link = joinLink(window.location.origin, import.meta.env.BASE_URL, code, i18n.language);

  async function copy() {
    try {
      // Absent on a plain-http address, such as a laptop opened from a phone on the LAN.
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-label={t('lobby.invite')}
      className={`flex flex-col items-center gap-2 ${large ? 'shrink-0' : ''}`}
    >
      <p
        className={`font-bold tracking-widest ${large ? 'text-5xl' : 'text-4xl'}`}
        data-testid="room-code"
        dir="ltr"
      >
        {code}
      </p>
      {/* Ink on white, taken from the text colour; the margin is the quiet zone scanners need.
          The SVG scales from its viewBox, so a large one is sized by CSS to the screen. */}
      <QRCodeSVG
        bgColor="none"
        className={large ? 'size-80 text-ink' : 'text-ink'}
        fgColor="currentColor"
        marginSize={2}
        size={160}
        title={t('lobby.qr')}
        value={link}
      />
      <p
        className={`text-center break-all select-all ${large ? 'w-80 text-base' : 'text-sm'}`}
        data-testid="join-link"
        dir="ltr"
      >
        {link}
      </p>
      {!large && (
        <div className="flex flex-wrap justify-center gap-2">
          {/* Only where the browser has a share sheet: elsewhere Copy link does all it could. */}
          {canShare(navigator) && (
            <ShareButton
              className="bg-blue text-paper"
              data={{
                title: t('app.name'),
                text: `${t('app.name')} · ${t('room.title', { code })}`,
                url: link,
              }}
              label={t('lobby.share')}
              mark={<JoinedDots />}
              testId="share-room"
              what="room"
            />
          )}
          <button className={`${BUTTON} border-2 border-ink`} onClick={copy} type="button">
            {copied ? t('lobby.copied') : t('lobby.copy')}
          </button>
        </div>
      )}
    </section>
  );
}
