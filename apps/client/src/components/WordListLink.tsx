// SPDX-License-Identifier: AGPL-3.0-only
//
// "Help improve this list", by a word language no native speaker has checked yet (HN-I18N-6,
// D-14). It opens an email to the site's address with the language in the subject.

import { useTranslation } from 'react-i18next';
import { WORD_LANGUAGES } from '../i18n/languages.ts';

const ADDRESS = 'hello@oursharedcode.com';

export function WordListLink({ lang }: { lang: string }) {
  const { t } = useTranslation();
  const list = WORD_LANGUAGES.find((l) => l.code === lang);
  if (!list || list.reviewed) return null;

  // Not translated: the author reads it.
  const subject = encodeURIComponent(`Hintuition word list: ${list.name} [${list.code}]`);

  return (
    <a
      className="flex min-h-11 items-center self-start text-sm underline"
      href={`mailto:${ADDRESS}?subject=${subject}`}
    >
      {t('lobby.improveList')}
    </a>
  );
}
