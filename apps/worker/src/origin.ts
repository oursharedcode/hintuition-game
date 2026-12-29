// SPDX-License-Identifier: AGPL-3.0-only

/** The Origin if it is on the comma-separated allow-list, else null (HN-NET-3). */
export function allowedOrigin(origin: string | null, allowList: string): string | null {
  if (!origin) return null;
  const allowed = allowList.split(',').map((entry) => entry.trim());
  return allowed.includes(origin) ? origin : null;
}
