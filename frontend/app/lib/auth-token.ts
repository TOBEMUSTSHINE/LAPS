/**
 * Cross-origin session fallback for iOS Safari/WebKit (and Chrome on iOS).
 *
 * ITP blocks third-party cookies when the SPA and API are on different hosts
 * (e.g. Vercel ↔ Render). Better Auth's bearer plugin exposes the session
 * token via `set-auth-token`; we persist it and send `Authorization: Bearer`.
 */

const STORAGE_KEY = "laps_auth_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value?.trim() ? value : null;
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null | undefined) {
  if (typeof window === "undefined") return;
  try {
    const next = typeof token === "string" ? token.trim() : "";
    if (next) window.localStorage.setItem(STORAGE_KEY, next);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode / blocked storage */
  }
}

export function clearAuthToken() {
  setAuthToken(null);
}

/** Merge credentials + optional Bearer header into a fetch RequestInit. */
export function withAuth(init: RequestInit = {}): RequestInit {
  const headers = new Headers(init.headers);
  const token = getAuthToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return {
    ...init,
    headers,
    credentials: "include",
  };
}
