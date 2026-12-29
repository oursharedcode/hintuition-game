// SPDX-License-Identifier: AGPL-3.0-only
//
// The game's name as its coloured logo, on Home and the TV page, by the interface language (D-31,
// D-32, D-36): НАМЁКИ in Russian, НАТЯКУЇЦІЯ in Ukrainian, אינטואיציה in Hebrew, Hintuition in every
// other.
// The pictures in `public/logo/` are the originals from `docs/logo/` with the white margin trimmed,
// 1056 px wide (twice the TV page's column), as near-lossless WebP. Their colours are the logo's
// own, an exception to D-2.

import { useTranslation } from 'react-i18next';

/** Each logo's height at 1056 px wide; a language without a logo of its own has the English one. */
const HEIGHT = { en: 324, ru: 362, uk: 314, he: 316 };

/**
 * As wide as its box, and at most a share of the screen's height, so that a TV need not scroll and
 * a phone held sideways still shows Home's main button.
 */
export function Logo() {
  const { t, i18n } = useTranslation();
  const name = i18n.language in HEIGHT ? (i18n.language as keyof typeof HEIGHT) : 'en';
  return (
    <img
      alt={t('app.name')}
      className="h-auto max-h-[22vh] w-full object-contain"
      height={HEIGHT[name]}
      src={`${import.meta.env.BASE_URL}logo/${name}.webp`}
      width={1056}
    />
  );
}
