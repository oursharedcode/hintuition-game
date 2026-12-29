// SPDX-License-Identifier: AGPL-3.0-only
//
// A button that sends a link through the device's share sheet, or copies it where there is none
// and says so (D-40). A tap is counted (D-41). The two marks are drawn here: we use no icon
// library.

import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Shareable } from '@hintuition/shared';
import { countStep } from '../net/count.ts';
import { shareLink, type ShareData } from '../net/share.ts';
import { BUTTON } from './styles.ts';

const MARK = {
  'aria-hidden': true,
  className: 'shrink-0',
  height: 20,
  viewBox: '0 0 24 24',
  width: 20,
} as const;

/** Three joined dots: the mark that Android gives to sharing. */
export const JoinedDots = () => (
  <svg {...MARK}>
    <path
      d="M8.2 10.7l7.6-4.4M8.2 13.3l7.6 4.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle cx="18" cy="5" fill="currentColor" r="3" />
    <circle cx="6" cy="12" fill="currentColor" r="3" />
    <circle cx="18" cy="19" fill="currentColor" r="3" />
  </svg>
);

/** A paper plane, on its way. */
export const PaperPlane = () => (
  <svg {...MARK}>
    <path
      d="M21 3L3 10.5l7 3.5 3.5 7L21 3zM21 3L10 14"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

interface Props {
  label: string;
  mark: ReactNode;
  data: ShareData;
  className: string;
  testId: string;
  /** Which of the two buttons, for the visitor counter. */
  what: Shareable;
}

export function ShareButton({ label, mark, data, className, testId, what }: Props) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  async function share() {
    countStep({ e: 'share', what });
    setCopied((await shareLink(navigator, data)) === 'copied');
  }

  return (
    <button
      className={`${BUTTON} inline-flex items-center justify-center gap-2 ${className}`}
      data-testid={testId}
      onClick={share}
      type="button"
    >
      {mark}
      {copied ? t('lobby.copied') : label}
    </button>
  );
}
