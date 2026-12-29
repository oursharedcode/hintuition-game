// SPDX-License-Identifier: AGPL-3.0-only
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { setLanguage } from './i18n/index.ts';
import { loadLanguageChoice, startLanguage } from './i18n/languages.ts';
import { countOpening } from './net/count.ts';
import { langFromSearch } from './net/link.ts';
import './styles/index.css';

function render() {
  // First, so that a step of the first screen comes after the visit (D-34).
  countOpening();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

// A join link opens in the host's language (D-19); otherwise the one picked on this device, or
// the browser's (HN-I18N-1). Another locale's text arrives before the first render, so the page
// never flashes English; if it cannot be fetched, the page opens in English.
const lang = startLanguage(
  langFromSearch(window.location.search),
  loadLanguageChoice(),
  navigator.languages ?? [navigator.language],
);
if (lang === 'en') render();
else
  void setLanguage(lang)
    .catch(() => undefined)
    .finally(render);
