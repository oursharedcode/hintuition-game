// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { DEV_PORTS } from '@hintuition/shared';

/**
 * A build must name its room server: a build that fell back to the local one would ship a page
 * that can never connect (design §12).
 */
function requireApiUrl(value: string | undefined): void {
  let url: URL | null;
  try {
    url = value ? new URL(value) : null;
  } catch {
    url = null;
  }
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
    throw new Error(
      `VITE_API_URL must be the room server's http(s) address for a build; got ${JSON.stringify(value ?? '')}. ` +
        'E.g. VITE_API_URL=https://hintuition-api.oursharedcode.com npm run build',
    );
  }
}

/**
 * The TV page, `/hintuition/tv` (D-25), is the same app, but the site is static files, so the
 * build puts a copy of the page at `tv/index.html`. It runs after Vite has written `index.html`.
 * Search engines list the game (D-16) but not this second address of it.
 */
const tvPage: Plugin = {
  name: 'hintuition-tv-page',
  apply: 'build',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const page = bundle['index.html'];
    if (page?.type !== 'asset') throw new Error('The build has no index.html to copy for /tv.');
    const html = String(page.source);
    const source = html.replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>');
    if (source === html) throw new Error('index.html has no </head> to put noindex before.');
    this.emitFile({ type: 'asset', fileName: 'tv/index.html', source });
  },
};

// Served at www.oursharedcode.com/hintuition (D-12). Ports per D-13; strictPort so a busy port
// fails instead of drifting.
export default defineConfig(({ command, mode }) => {
  if (command === 'build') requireApiUrl(loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL);
  return {
    base: '/hintuition/',
    plugins: [react(), tailwindcss(), tvPage],
    build: {
      // The game, and the stats page beside it (D-34).
      rolldownOptions: { input: { index: 'index.html', stats: 'stats/index.html' } },
      // With two pages the polyfill for old browsers would become a file of its own, and so one
      // more request before the game shows. Neither page has a module to preload.
      modulePreload: { polyfill: false },
      // The full licence texts of the libraries, for the Credits page (HN-IP-6).
      license: { fileName: 'licences.txt' },
    },
    server: { host: '127.0.0.1', port: DEV_PORTS.client, strictPort: true },
    preview: { host: '127.0.0.1', port: DEV_PORTS.preview, strictPort: true },
  };
});
