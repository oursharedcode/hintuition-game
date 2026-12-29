// SPDX-License-Identifier: AGPL-3.0-only
//
// How to play, a box that scrolls on its own on both Home screens (T-3.12, D-20): the short
// rules first, then the details with real game screenshots. The text is docs/GAME_RULES.md,
// kept in the locale files. The pictures are made by `npm run screenshots`; they are images,
// not code, so they cost the first load nothing (HN-NFR-1), and load only when scrolled to
// (`Picture`).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Shot = 'lobby' | 'hinter' | 'guesser' | 'board' | 'end';

const SIZE: Record<Shot, { width: number; height: number }> = {
  lobby: { width: 360, height: 640 },
  hinter: { width: 360, height: 640 },
  guesser: { width: 360, height: 640 },
  board: { width: 640, height: 360 },
  end: { width: 360, height: 640 },
};

export function HowToPlay() {
  const { t } = useTranslation();
  return (
    <section
      aria-labelledby="howto-title"
      className="flex max-h-96 flex-col gap-4 overflow-y-auto rounded-lg border border-ink/30 p-4"
      data-testid="howto"
      // A box that scrolls must take keyboard focus, so that arrow keys can scroll it.
      tabIndex={0}
    >
      <h2 className="text-xl font-bold" id="howto-title">
        {t('howto.title')}
      </h2>

      <Part title={t('howto.idea.title')}>
        {/* A line break starts a new paragraph. The Russian ends with the reason for its name (D-31). */}
        {t('howto.idea.text')
          .split('\n')
          .map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
      </Part>

      <Part title={t('howto.winning.title')}>
        <p>{t('howto.winning.left')}</p>
        <p>{t('howto.winning.text')}</p>
      </Part>

      <h3 className="border-t border-ink/30 pt-4 text-lg font-bold">{t('howto.detail')}</h3>

      <Picture shot="lobby" />

      <Part title={t('howto.board.title')}>
        <p>{t('howto.board.size')}</p>
        <ul className="list-disc ps-5">
          <li>{t('howto.board.team')}</li>
          <li>{t('howto.board.neutral')}</li>
          <li>{t('howto.board.trap')}</li>
        </ul>
        <p>{t('howto.board.map')}</p>
      </Part>

      <Picture shot="hinter" />

      <Part title={t('howto.turn.title')}>
        <ol className="list-decimal ps-5">
          <li>
            {t('howto.turn.hint')}
            <p>{t('howto.turn.refused')}</p>
          </li>
          <li>
            {t('howto.turn.guess')}
            <ul className="list-disc ps-5">
              <li>{t('howto.turn.own')}</li>
              <li>{t('howto.turn.trap')}</li>
              <li>{t('howto.turn.other')}</li>
            </ul>
          </li>
          <li>{t('howto.turn.limit')}</li>
        </ol>
      </Part>

      <Picture shot="guesser" />
      <Picture shot="end" />
      <Picture shot="board" />

      <Part title={t('howto.bots.title')}>
        <p>{t('howto.bots.text')}</p>
      </Part>

      <Part title={t('howto.tips.title')}>
        <ul className="list-disc ps-5">
          <li>{t('howto.tips.safe')}</li>
          <li>{t('howto.tips.risk')}</li>
          <li>{t('howto.tips.quiet')}</li>
        </ul>
      </Part>
    </section>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </div>
  );
}

/**
 * A screenshot with its caption; phone pictures shown narrower than the box. It has no address
 * until it scrolls into the box's view: the browser's own `loading="lazy"` fetches pictures this
 * near the top of the page straight away. Its space is kept meanwhile, so nothing jumps.
 */
function Picture({ shot }: { shot: Shot }) {
  const { t, i18n } = useTranslation();
  // Every language has pictures of its own (T-7.4): the English in `howto/`, the others inside it.
  const dir = i18n.language === 'en' ? '' : `${i18n.language}/`;
  const { width, height } = SIZE[shot];
  const phone = height > width;
  const img = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = img.current;
    if (!el || near) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { root: el.closest('[data-testid=howto]'), rootMargin: '0px 0px 64px 0px' },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [near]);

  return (
    <figure className="flex flex-col items-center gap-2">
      <img
        alt=""
        className={`h-auto rounded-lg border border-ink/30 ${phone ? 'w-3/5' : 'w-full'}`}
        decoding="async"
        height={height}
        ref={img}
        src={near ? `${import.meta.env.BASE_URL}howto/${dir}${shot}.webp` : undefined}
        style={{ aspectRatio: `${width} / ${height}` }}
        width={width}
      />
      <figcaption className="text-sm">{t(`howto.shots.${shot}`)}</figcaption>
    </figure>
  );
}
