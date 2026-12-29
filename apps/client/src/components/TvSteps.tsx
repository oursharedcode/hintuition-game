// SPDX-License-Identifier: AGPL-3.0-only
//
// How to open the Board screen on a TV: what to do on the phone, then in the TV's browser, on the
// TV page. On the host's Home and in the host's Lobby (D-25).

import { useTranslation } from 'react-i18next';

export function TvSteps() {
  const { t } = useTranslation();
  const address = `${window.location.origin}${import.meta.env.BASE_URL}tv`;

  return (
    <section className="text-sm" data-testid="tv-steps">
      <h2 className="font-semibold">{t('tv.steps.title')}</h2>
      <p>{t('tv.steps.phone')}</p>
      <ul className="list-disc ps-5">
        <li>{t('tv.steps.create')}</li>
      </ul>
      <p>{t('tv.steps.tv')}</p>
      <ul className="list-disc ps-5">
        <li className="break-all">{t('tv.steps.go', { address })}</li>
        <li>{t('tv.steps.type')}</li>
        <li>{t('tv.steps.press')}</li>
      </ul>
    </section>
  );
}
