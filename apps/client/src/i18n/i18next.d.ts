// SPDX-License-Identifier: AGPL-3.0-only
//
// Typed keys: `t('no.such.key')` fails the typecheck. English is the reference locale.

import 'i18next';
import type en from './en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}
