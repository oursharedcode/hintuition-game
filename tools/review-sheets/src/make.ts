// SPDX-License-Identifier: AGPL-3.0-only
//
// Prints the review sheets (T-7.7) as PDFs into `tools/review-sheets/dist`, which git ignores, with
// the browser of the e2e tests. Run it with `npm run make:review-sheets` for every language, or
// name some: `... -- es de fr ru`.

import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { englishName, REVIEW_LANGS, reviewPage } from './sheets.ts';

const OUT = fileURLToPath(new URL('../dist/', import.meta.url));

const asked = process.argv.slice(2);
const unknown = asked.filter((code) => !REVIEW_LANGS.some((lang) => lang === code));
if (unknown.length > 0) {
  console.error(`No review sheet for: ${unknown.join(', ')}. There are: ${REVIEW_LANGS.join(' ')}`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const lang of REVIEW_LANGS.filter((l) => asked.length === 0 || asked.includes(l))) {
    const file = `${OUT}Hintuition review - ${englishName(lang)}.pdf`;
    await page.setContent(reviewPage(lang));
    await page.pdf({
      path: file,
      format: 'A5',
      printBackground: true,
      outline: true,
      margin: { top: '9mm', right: '8mm', bottom: '13mm', left: '8mm' },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width: 100%; text-align: center; font: 8pt 'Segoe UI', sans-serif; color: #1F2937">${englishName(lang)}, page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`,
    });
    console.log(file);
  }
} finally {
  await browser.close();
}
