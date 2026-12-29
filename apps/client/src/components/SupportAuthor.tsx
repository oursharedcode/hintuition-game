// SPDX-License-Identifier: AGPL-3.0-only
//
// The Support Author button and its sheet (HN-SUP-1, -2, -3; D-3, D-22), ported from the
// oursharedcode.com home page (design §8): a heart that beats and a label that hops after it.
// The sheet is the browser's own popover, so Esc, the close button and a tap outside all close
// it; a card in the middle on a computer, a sheet rising from the bottom on a phone. A browser
// without popovers gets a plain link to the site's sheet, in a new tab. The visitor counter
// learns that the sheet was opened and which of its options was used first, never by whom (D-34).

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import type { GiftWay, SupportScreen } from '@hintuition/shared';
import { countStep } from '../net/count.ts';
import { supportLink } from '../net/lobby.ts';
import { LIGHTNING_QR } from '../support-qr.generated.ts';
import { SUPPORT } from '../support.config.ts';

const HAS_POPOVER =
  typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

const ACTION =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-center font-semibold';
const LINK = `${ACTION} border-ink/30 hover:border-ink`;
const PRIMARY = `${ACTION} border-2 border-orange bg-orange/10 hover:bg-orange/20`;
const CODE =
  'inline-block max-w-full rounded-lg border border-ink/30 px-3 py-1.5 font-mono text-sm break-all select-all';

const countGift = (way: GiftWay) => countStep({ e: 'gift', way });

/**
 * `panel` is the big form for the Board screen's lobby, at its top right (D-24, D-26): a bigger
 * heart over its label, over a QR code that opens the game's Home with this sheet open
 * (`#support`).
 * `heart` is the form for a game in play: the heart alone, its label read out but not shown
 * (HN-SUP-5).
 * `at` is the screen the button is on, for the visitor counter (D-41).
 *
 * The small forms keep to the top right in a right-to-left language too, unmirrored, as on the
 * site (design §8): `ml-auto` pushes the button right in either direction, and `rtl:order-first`
 * makes it the right-hand end of a row that runs right to left. In a row too short for it, as on
 * a phone's Home in some languages, the label gives way first: it takes two lines.
 */
export function SupportAuthor({
  at,
  panel = false,
  heart = false,
}: {
  at: SupportScreen;
  panel?: boolean;
  heart?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const sheet = useRef<HTMLElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const titleId = useId();

  // A scanned `#support` link opens the sheet on load. The hash is then dropped, so another
  // screen's button does not open it again.
  useEffect(() => {
    const el = sheet.current;
    if (!el || window.location.hash !== '#support') return;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    countStep({ e: 'support', at: 'qr' });
    if (!el.matches(':popover-open')) {
      el.showPopover();
      el.focus({ preventScroll: true });
    }
  }, []);

  // Back to the button once the sheet closes, so a keyboard user carries on where they were.
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const back = (event: Event) => {
      if ((event as ToggleEvent).newState === 'closed')
        opener.current?.focus({ preventScroll: true });
    };
    el.addEventListener('toggle', back);
    return () => el.removeEventListener('toggle', back);
  }, []);

  function open(event: MouseEvent) {
    countStep({ e: 'support', at });
    if (!sheet.current) return; // no popovers: the link opens the site's sheet
    event.preventDefault();
    sheet.current.showPopover();
    sheet.current.focus({ preventScroll: true });
  }

  // A tap on the dimmed page lands on the sheet itself (its backdrop); it closes it.
  function closeOutside(event: MouseEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) event.currentTarget.hidePopover();
  }

  const words = t('support.open').split(' ');

  const size = panel
    ? 'min-h-12 shrink-0 flex-col gap-1'
    : heart
      ? 'ml-auto min-h-11 min-w-11 shrink-0 justify-center rtl:order-first'
      : 'ml-auto min-h-11 shrink-99 gap-1.5 rtl:order-first';

  const button = (
    <a
      aria-haspopup={HAS_POPOVER ? 'dialog' : undefined}
      aria-label={heart ? t('support.open') : undefined}
      className={`group inline-flex items-center px-1 ${size}`}
      data-testid="support-open"
      dir="ltr"
      href={SUPPORT.siteSheet}
      onClick={open}
      ref={opener}
      rel="noopener noreferrer"
      target="_blank"
      title={heart ? t('support.open') : undefined}
    >
      <span
        aria-hidden="true"
        className={`support-heart inline-block leading-none text-heart ${panel ? 'text-4xl' : 'text-2xl'}`}
      >
        ♥
      </span>
      {!heart && (
        <span
          className={`rounded-full border border-ink/30 py-1 text-center font-semibold group-hover:border-ink ${panel ? 'px-4 text-lg' : 'px-3.5'}`}
          dir={i18n.dir(i18n.language)}
        >
          {words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span
                className="support-hop inline-block"
                style={{ animationDelay: `${200 + 110 * i}ms` }}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      )}
    </a>
  );

  return (
    <>
      {panel ? (
        <section
          aria-label={t('support.title')}
          className="flex w-62 shrink-0 flex-col items-center gap-2 rounded-2xl border border-ink/30 p-3"
          data-testid="support-panel"
        >
          {button}
          {/* Ink on white, a third of the screen's height, so it scans from a sofa (HN-UI-6). */}
          <QRCodeSVG
            bgColor="none"
            className="size-44 text-ink"
            fgColor="currentColor"
            marginSize={2}
            size={160}
            title={t('support.panelQr')}
            value={supportLink(window.location.origin, import.meta.env.BASE_URL, i18n.language)}
          />
          <p className="text-center">{t('support.scan')}</p>
        </section>
      ) : (
        button
      )}

      {HAS_POPOVER && (
        <section
          aria-labelledby={titleId}
          className="support-sheet"
          data-testid="support-sheet"
          onClick={closeOutside}
          popover="auto"
          ref={sheet}
          role="dialog"
          tabIndex={-1}
        >
          <div className="mb-1.5 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-heart/15 text-lg text-heart"
            >
              ♥
            </span>
            <h2 className="flex-1 text-lg font-bold" id={titleId}>
              {t('support.title')}
            </h2>
            <button
              aria-label={t('support.close')}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/30 hover:border-ink"
              onClick={() => sheet.current?.hidePopover()}
              type="button"
            >
              <svg aria-hidden="true" height="18" viewBox="0 0 24 24" width="18">
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                />
              </svg>
            </button>
          </div>
          <p className="mb-3 text-sm text-ink/80">{t('support.voluntary')}</p>

          <Rail hint={t('support.payid.hint')} note={t('support.payid.note')} title="PayID">
            <Address primary value={SUPPORT.payId} way="payid" />
          </Rail>

          <Rail hint={t('support.sponsors.hint')} title="GitHub Sponsors">
            <a
              className={LINK}
              href={SUPPORT.sponsorsUrl}
              onClick={() => countGift('sponsors')}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('support.sponsors.open')}
              <Icon d="M8 16 16 8M9 8h7v7" />
            </a>
          </Rail>

          <Rail
            hint={t('support.lightning.hint')}
            note={t('support.lightning.note')}
            title="Bitcoin Lightning"
          >
            {/* Drawn at build time (scripts/make-support-qr.mjs): ink on white, quiet zone included. */}
            <svg
              aria-label={t('support.lightning.qr')}
              className="mb-3 size-52 max-w-full self-center bg-white text-ink"
              role="img"
              shapeRendering="crispEdges"
              viewBox={`0 0 ${LIGHTNING_QR.size} ${LIGHTNING_QR.size}`}
            >
              <path d={LIGHTNING_QR.path} fill="currentColor" />
            </svg>
            <Address center value={SUPPORT.lightningAddress} way="lightning" />
            <a
              className={`${PRIMARY} mt-2.5`}
              href={SUPPORT.lightningUrl}
              onClick={() => countGift('lightning')}
            >
              <Icon d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9ZM4 9.5h16" />
              {t('support.lightning.open')}
            </a>
          </Rail>

          <div className="flex flex-col gap-2.5 border-t border-ink/30 pt-3.5">
            <a
              className={LINK}
              href={SUPPORT.kofiUrl}
              onClick={() => countGift('kofi')}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Icon d="M4 5h12a1 1 0 0 1 1 1v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V6a1 1 0 0 1 1-1ZM17 7h1.5a2.5 2.5 0 0 1 0 5H17M4 20h13" />
              {t('support.kofi')}
            </a>
            {/* PayPal's wordmark in our ink, not its own colours (D-2, D-23). */}
            <a
              className={LINK}
              href={SUPPORT.paypalUrl}
              onClick={() => countGift('paypal')}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="text-lg font-extrabold italic" translate="no">
                PayPal
              </span>
            </a>
            <p className="text-sm text-ink/80">{t('support.paypal.hint')}</p>
          </div>
        </section>
      )}
    </>
  );
}

function Rail({
  title,
  note,
  hint,
  children,
}: {
  title: string;
  note?: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col border-t border-ink/30 py-3.5">
      <h3 className="mb-2 font-semibold">
        <span translate="no">{title}</span>
        {note && <span className="ms-1.5 text-sm font-normal text-ink/80">{note}</span>}
      </h3>
      {children}
      <p className="mt-2 text-sm text-ink/80">{hint}</p>
    </div>
  );
}

/** An address in its own box, with a button that copies it. */
function Address({
  value,
  way,
  primary = false,
  center = false,
}: {
  value: string;
  way: GiftWay;
  primary?: boolean;
  center?: boolean;
}) {
  const { t } = useTranslation();
  const code = useRef<HTMLElement>(null);
  return (
    <>
      <code
        className={`${CODE} mb-2.5 ${center ? 'self-center' : 'self-start'}`}
        dir="ltr"
        ref={code}
        translate="no"
      >
        {value}
      </code>
      <CopyButton
        label={t(primary ? 'support.copyPayId' : 'support.copyAddress')}
        primary={primary}
        target={code}
        value={value}
        way={way}
      />
    </>
  );
}

/**
 * Copies a value and says so on the button for a moment. A browser that refuses the clipboard
 * (a plain-http address, or no permission) gets the address selected instead, and the button
 * says to copy it (as on the site).
 */
function CopyButton({
  value,
  way,
  label,
  primary,
  target,
}: {
  value: string;
  way: GiftWay;
  label: string;
  primary: boolean;
  target: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation();
  const [done, setDone] = useState<'copied' | 'selected' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    countGift(way);
    let result: 'copied' | 'selected' = 'copied';
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      if (target.current) {
        const range = document.createRange();
        range.selectNodeContents(target.current);
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      result = 'selected';
    }
    setDone(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(null), 2200);
  }

  return (
    <button
      className={`${primary ? PRIMARY : LINK} ${done ? 'font-bold' : ''}`}
      onClick={copy}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="shrink-0"
        fill="none"
        height="18"
        viewBox="0 0 24 24"
        width="18"
      >
        {done === 'copied' ? (
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        ) : (
          <>
            <rect
              height="11.5"
              rx="2.5"
              stroke="currentColor"
              strokeWidth="1.8"
              width="11.5"
              x="8.5"
              y="8.5"
            />
            <path
              d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </>
        )}
      </svg>
      <span aria-live="polite">
        {done === 'copied'
          ? t('support.copied')
          : done === 'selected'
            ? t('support.selected')
            : label}
      </span>
    </button>
  );
}

/** A single-colour outline icon, drawn in the text's own colour (HN-SUP-3). */
function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      fill="none"
      height="18"
      viewBox="0 0 24 24"
      width="18"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}
