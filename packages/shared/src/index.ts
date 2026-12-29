// SPDX-License-Identifier: AGPL-3.0-only

export * from './rules/index.ts';
export * from './bot/index.ts';
export * from './protocol.ts';
export * from './languages.ts';
export * from './stats.ts';

/** Local dev ports (D-13). */
export const DEV_PORTS = { client: 5230, worker: 5231, inspector: 5232, preview: 5233 } as const;
