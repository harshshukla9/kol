/**
 * Client-safe Twitter avatar URL helpers (no Node/Mongo imports).
 */

/** Prefer stored OAuth/API URL; otherwise unavatar proxy by handle. */
export function resolveTwitterAvatarUrl(
  username: string,
  storedAvatarUrl?: string | null
): string {
  const stored = storedAvatarUrl?.trim();
  if (stored) {
    return stored.replace("_normal.", "_400x400.");
  }

  const handle = username.replace(/^@/, "").trim().toLowerCase();
  if (!handle) return "";

  return `https://unavatar.io/twitter/${encodeURIComponent(handle)}`;
}

/** Default avatar URL from handle alone. */
export function twitterAvatarFromHandle(username: string): string {
  return resolveTwitterAvatarUrl(username, null);
}
