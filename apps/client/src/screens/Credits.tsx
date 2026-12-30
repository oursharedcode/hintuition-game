// SPDX-License-Identifier: AGPL-3.0-only
//
// Credits (HN-IP-6): the game's licence and the link to its source (D-45), the libraries in the
// client and the data the card words were chosen with (apps/worker/src/words/SOURCES.md), the word
// vectors the bots' data is made from (apps/worker/assets/bot/SOURCES.md), and the Christmas 2026
// slide whistle and fireworks (D-29, D-33). Each one opens the full text of its licence.

import { useTranslation } from 'react-i18next';
import { SupportAuthor } from '../components/SupportAuthor.tsx';

/** The public copy of the code (D-45), at the address that the root package.json names. */
const SOURCE = 'https://github.com/oursharedcode/hintuition-game';

/** The build writes the licence texts of the libraries in this file (vite.config.ts). */
const BUNDLED = `${import.meta.env.BASE_URL}licences.txt`;
const CC = 'https://creativecommons.org';

/** Names, licence ids and copyright lines are quoted as they are, never translated. */
const LIBRARIES = [
  {
    name: 'React, React DOM, Scheduler',
    licence: 'MIT',
    text: BUNDLED,
    owner: '© Meta Platforms, Inc. and affiliates',
  },
  { name: 'i18next', licence: 'MIT', text: BUNDLED, owner: '© 2011-present i18next' },
  { name: 'react-i18next', licence: 'MIT', text: BUNDLED, owner: '© 2015-present i18next' },
  { name: 'qrcode.react', licence: 'ISC', text: BUNDLED, owner: '© 2015 Paul O’Shannessy' },
  { name: 'Zod', licence: 'MIT', text: BUNDLED, owner: '© 2025 Colin McDonnell' },
  {
    name: 'Tailwind CSS',
    licence: 'MIT',
    text: 'https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE',
    owner: '© Tailwind Labs, Inc.',
  },
];

/** The wordfreq licence asks for the SUBTLEX credit too. The bots' word data is made from the
 * fastText vectors, and is under their licence. */
const DATA = [
  {
    name: 'fastText word vectors for 157 languages',
    licence: 'CC BY-SA 3.0',
    text: `${CC}/licenses/by-sa/3.0/`,
    owner: 'E. Grave, P. Bojanowski, P. Gupta, A. Joulin and T. Mikolov, 2018',
  },
  {
    name: 'wordfreq',
    licence: 'CC BY-SA 4.0',
    text: `${CC}/licenses/by-sa/4.0/`,
    owner: '© Robyn Speer; SUBTLEX © Marc Brysbaert et al.',
  },
  {
    name: 'LDNOOBW',
    licence: 'CC BY 4.0',
    text: `${CC}/licenses/by/4.0/`,
    owner: '© 2012–2020 Shutterstock, Inc.',
  },
  {
    name: 'WordNet 3.0',
    licence: 'WordNet License',
    text: 'https://wordnet.princeton.edu/license-and-commercial-use',
    owner: '© 2006 Princeton University',
  },
  // It tells the forms of a Russian word apart, for the bots' Russian data (T-7.3).
  {
    name: 'OpenCorpora dictionary',
    licence: 'CC BY-SA 3.0',
    text: `${CC}/licenses/by-sa/3.0/`,
    owner: 'OpenCorpora, opencorpora.org',
  },
];

/** The whistle and the fireworks of Christmas 2026 (net/christmasSound.ts); the voices are the
 * owner's own. */
const SOUNDS = [
  {
    name: 'FX swanee whistle down.wav (Freesound 497093)',
    licence: 'CC0 1.0',
    text: `${CC}/publicdomain/zero/1.0/`,
    owner: 'v0idation',
  },
  {
    name: 'Fireworks Show with Crowd 3 (Short) (Freesound 870494)',
    licence: 'CC0 1.0',
    text: `${CC}/publicdomain/zero/1.0/`,
    owner: 'CHallSmith',
  },
];

export function Credits({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          className="min-h-11 rounded-lg border border-ink/60 px-4 font-semibold"
          onClick={onBack}
          type="button"
        >
          {t('credits.back')}
        </button>
        <SupportAuthor at="credits" />
      </div>
      <h1 className="text-2xl font-bold">{t('credits.title')}</h1>
      <p>
        {t('credits.licence')}{' '}
        <a
          className="font-semibold underline"
          href={SOURCE}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('credits.source')}
        </a>
      </p>

      <CreditList title={t('credits.libraries')} items={LIBRARIES} />
      <CreditList title={t('credits.data')} items={DATA} />
      <CreditList title={t('credits.sounds')} items={SOUNDS} />
    </main>
  );
}

function CreditList({ title, items }: { title: string; items: typeof LIBRARIES }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.name}>
            <a className="block" href={item.text} rel="noopener noreferrer" target="_blank">
              <span className="font-semibold">{item.name}</span> ·{' '}
              <span className="underline">{item.licence}</span>
              <br />
              <span dir="ltr">{item.owner}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
