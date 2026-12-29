// SPDX-License-Identifier: AGPL-3.0-only
//
// The screenshots in How to play (T-3.12): four phones and a Board screen play a short game,
// and the screens the rules talk about are saved as small WebP files the client serves from
// `public/howto/`. Not a test: run `npm run screenshots` after a screen changes, look at the
// pictures, and commit them. `SHOTS_LANG=ru,fr` makes those locales' sets instead, in `howto/ru/`
// and `howto/fr/`: the browsers speak that language, so the host's room deals its words too. Ten
// locales at most in one run: each makes a room, and the server allows ten an hour (HN-NET-4).

import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import sharp from 'sharp';
import { checkHint, UI_LANGS } from '../packages/shared/src/index.ts';

const LANGS = (process.env.SHOTS_LANG ?? 'en').split(',');

const textOf = (lang: string) =>
  JSON.parse(
    readFileSync(resolve(import.meta.dirname, `../apps/client/src/i18n/${lang}.json`), 'utf8'),
  );
type Text = ReturnType<typeof textOf>;

const NAMES: Record<string, string[]> = {
  en: ['Ana', 'Ben', 'Cy', 'Di'],
  ru: ['Аня', 'Боря', 'Вика', 'Гоша'],
  fr: ['Léa', 'Hugo', 'Inès', 'Paul'],
  de: ['Lea', 'Jonas', 'Mia', 'Felix'],
  id: ['Ayu', 'Budi', 'Citra', 'Dimas'],
  it: ['Anna', 'Luca', 'Sara', 'Marco'],
  zh: ['小雨', '阿杰', '小雪', '大伟'],
  yue: ['阿明', '家欣', '志強', '美玲'],
  ja: ['はな', 'けん', 'ゆい', 'そら'],
  ko: ['민지', '준호', '수아', '지훈'],
  'pt-br': ['Ana', 'Caio', 'Bia', 'Davi'],
  'es-419': ['Ana', 'Mateo', 'Sofía', 'Diego'],
  'es-es': ['Lucía', 'Pablo', 'Marta', 'Hugo'],
  uk: ['Оля', 'Тарас', 'Іра', 'Богдан'],
  he: ['נועה', 'איתי', 'מאיה', 'עומר'],
  fa: ['سارا', 'علی', 'مریم', 'رضا'],
  ta: ['மீனா', 'அருண்', 'கவிதா', 'குமார்'],
  hi: ['आशा', 'रवि', 'मीरा', 'अमित'],
  te: ['లక్ష్మి', 'రవి', 'సీత', 'అర్జున్'],
  bn: ['মিতা', 'রনি', 'তিথি', 'অমিত'],
  ar: ['سارة', 'عمر', 'ليلى', 'كريم'],
  sw: ['Amani', 'Juma', 'Neema', 'Baraka'],
  yo: ['Adé', 'Bọ́lá', 'Fẹ́mi', 'Ṣadé'],
};

/** Hints that read naturally; the first that the server would take is used. */
const HINTS: Record<string, string[]> = {
  en: ['river', 'music', 'garden', 'winter', 'light', 'travel'],
  ru: ['река', 'музыка', 'зима', 'дорога', 'детство', 'праздник'],
  fr: ['musique', 'hiver', 'voyage', 'enfance', 'nature', 'fête'],
  de: ['Musik', 'Winter', 'Reise', 'Kindheit', 'Natur', 'Urlaub'],
  id: ['musik', 'perjalanan', 'liburan', 'alam', 'cahaya', 'kenangan'],
  it: ['musica', 'inverno', 'viaggio', 'infanzia', 'natura', 'festa'],
  zh: ['音乐', '冬天', '旅行', '童年', '自然', '节日'],
  yue: ['音樂', '冬天', '旅行', '童年', '自然', '節日'],
  ja: ['音楽', '冬休み', '旅行', '自然', '思い出', '季節'],
  ko: ['음악', '겨울', '여행', '자연', '추억', '계절'],
  'pt-br': ['música', 'inverno', 'viagem', 'infância', 'natureza', 'festa'],
  'es-419': ['música', 'invierno', 'viaje', 'infancia', 'naturaleza', 'fiesta'],
  'es-es': ['música', 'invierno', 'viaje', 'infancia', 'naturaleza', 'fiesta'],
  uk: ['музика', 'зима', 'подорож', 'дитинство', 'природа', 'свято'],
  he: ['מוזיקה', 'חורף', 'טיול', 'ילדות', 'טבע', 'חופשה'],
  fa: ['موسیقی', 'زمستان', 'سفر', 'کودکی', 'طبیعت', 'جشن'],
  ta: ['இசை', 'பயணம்', 'இயற்கை', 'குளிர்காலம்', 'நினைவு', 'விழா'],
  hi: ['संगीत', 'यात्रा', 'प्रकृति', 'सर्दी', 'बचपन', 'त्योहार'],
  te: ['సంగీతం', 'ప్రయాణం', 'ప్రకృతి', 'చలికాలం', 'బాల్యం', 'పండుగ'],
  bn: ['সঙ্গীত', 'ভ্রমণ', 'প্রকৃতি', 'শীতকাল', 'শৈশব', 'উৎসব'],
  ar: ['موسيقى', 'سفر', 'طبيعة', 'شتاء', 'طفولة', 'عيد'],
  sw: ['muziki', 'safari', 'asili', 'baridi', 'utoto', 'sikukuu'],
  yo: ['ìṣẹ̀dá', 'ìrántí', 'ìfẹ́', 'àlàáfíà', 'ìsinmi', 'orin'],
};

type Team = 'blue' | 'orange';
const other = (team: Team): Team => (team === 'blue' ? 'orange' : 'blue');

const PHONE = { width: 360, height: 640 };
const TV = { width: 1280, height: 720 };

async function open(browser: Browser, size: { width: number; height: number }, lang: string) {
  const context = await browser.newContext({
    viewport: size,
    reducedMotion: 'reduce',
    locale: lang,
  });
  return context.newPage();
}

async function enter(page: Page, text: Text, name: string, code: string | null) {
  await page.goto(code ? `./?room=${code}` : './');
  await page.getByLabel(text.home.name).fill(name);
  await page.getByRole('button', { name: code ? text.home.join : text.home.create }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/[A-Z]{5}/);
}

async function sit(page: Page, text: Text, team: Team, role: 'hinter' | 'guesser') {
  await page.getByRole('button', { name: text.lobby.sit[team][role] }).click();
}

/** The page as WebP, `width` pixels wide; the TV is scaled down to phone-picture size. */
async function save(page: Page, file: string, width: number) {
  await page.mouse.move(0, 0);
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  await sharp(png).resize({ width }).webp({ quality: 70 }).toFile(file);
}

/** The first hint the server would take on this board (HN-PLAY-5). */
function pickHint(lang: string, words: string[], used: string[] = []): string {
  const board = { words, revealed: words.map(() => null) };
  const list = UI_LANGS.find((l) => l.code === lang)!.words;
  const hint = HINTS[lang]!.find((h) => !used.includes(h) && checkHint(h, board, list).ok);
  if (!hint) throw new Error(`${lang}: no hint in HINTS fits this board; run it again`);
  return hint;
}

for (const lang of LANGS) {
  test(`make the How to play screenshots: ${lang}`, async ({ browser }) => {
    const text = textOf(lang);
    const out = resolve(
      import.meta.dirname,
      '../apps/client/public/howto',
      lang === 'en' ? '' : lang,
    );
    mkdirSync(out, { recursive: true });
    const shot = (page: Page, name: string, width: number) =>
      save(page, resolve(out, `${name}.webp`), width);

    const [anaName, benName, cyName, diName] = NAMES[lang]!;
    const ana = await open(browser, PHONE, lang);
    await enter(ana, text, anaName!, null);
    const code = (await ana.getByTestId('room-code').innerText()).trim();
    const ben = await open(browser, PHONE, lang);
    const cy = await open(browser, PHONE, lang);
    const di = await open(browser, PHONE, lang);
    await enter(ben, text, benName!, code);
    await enter(cy, text, cyName!, code);
    await enter(di, text, diName!, code);
    await sit(ana, text, 'blue', 'hinter');
    await sit(ben, text, 'blue', 'guesser');
    await sit(cy, text, 'orange', 'hinter');
    await sit(di, text, 'orange', 'guesser');
    await expect(ana.getByTestId('team-orange')).toContainText(diName!);

    const board = await open(browser, TV, lang);
    await board.goto(`./?room=${code}&view=board`);
    await expect(board.getByTestId('team-orange')).toContainText(diName!);
    // The seats, not the join code above them: the picture is about choosing roles.
    await ana.getByTestId('team-blue').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await shot(ana, 'lobby', PHONE.width);

    await ana.getByRole('button', { name: text.lobby.start }).click();
    await expect(board.getByTestId('card').first()).toBeVisible();
    const first = (await board.getByTestId('turn').getAttribute('data-turn')) as Team;
    const hinter = { blue: ana, orange: cy };
    const guesser = { blue: ben, orange: di };
    const map = await hinter[first]
      .getByTestId('card')
      .evaluateAll((cards) => cards.map((c) => c.getAttribute('data-kind')));
    const cardsOf = (team: Team) => map.flatMap((kind, i) => (kind === team ? [i] : []));
    const words = await board.getByTestId('card').allInnerTexts();
    const hint = pickHint(lang, words);

    // The Hinter, word typed and number set, about to send.
    await hinter[first].getByTestId('hint-word').fill(hint);
    await hinter[first].getByRole('button', { name: text.game.more }).click();
    await shot(hinter[first], 'hinter', PHONE.width);
    await hinter[first].getByRole('button', { name: text.game.send }).click();
    await expect(board.getByTestId('hint')).toContainText(hint);

    // A Guesser: one card found, the next one picked.
    const [one, two] = cardsOf(first);
    await guesser[first].getByTestId('card').nth(one!).click();
    await guesser[first].getByTestId('reveal').click();
    await expect(board.getByTestId('card').nth(one!)).toHaveAttribute('data-revealed', 'true');
    await guesser[first].getByTestId('card').nth(two!).click();
    await expect(guesser[first].getByTestId('reveal')).toBeEnabled();
    // The pop-up of the new hint (D-21) has gone to the hint line.
    for (const page of [guesser[first], board]) {
      await expect(page.getByTestId('hint-flyer')).toHaveCount(0);
    }
    await shot(guesser[first], 'guesser', PHONE.width);

    // The Board screen across the room, mid-game.
    await shot(board, 'board', 640);

    // The other team finds all its cards and wins.
    await guesser[first].getByTestId('end-turn').click();
    const second = other(first);
    await expect(board.getByTestId('turn')).toHaveAttribute('data-turn', second);
    const toFind = cardsOf(second);
    await hinter[second].getByTestId('hint-word').fill(pickHint(lang, words, [hint]));
    for (let n = 1; n < Math.min(toFind.length, 9); n++) {
      await hinter[second].getByRole('button', { name: text.game.more }).click();
    }
    await hinter[second].getByRole('button', { name: text.game.send }).click();
    for (const card of toFind) {
      const target = guesser[second].getByTestId('card').nth(card);
      await target.click();
      await guesser[second].getByTestId('reveal').click();
      await expect(target).toHaveAttribute('data-revealed', 'true');
    }
    await expect(guesser[second].getByTestId('turn')).toHaveAttribute('data-winner', second);
    await guesser[second].evaluate(() => window.scrollTo(0, 0));
    await shot(guesser[second], 'end', PHONE.width);
  });
}
