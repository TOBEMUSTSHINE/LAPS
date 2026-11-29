import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";

type SessionData = NonNullable<ReturnType<typeof authClient.useSession>["data"]>;

/** Survives layout remounts so tab switches never flash the LAPS loader. */
let cachedSession: SessionData | null = null;
let resolvedOnce = false;

/**
 * Better Auth's useSession() can leave `isPending` stuck true after
 * get-session returns (especially when the body is `null`). This gate
 * resolves via getSession() so auth screens don't spin forever.
 *
 * Pending is only true until the first resolution — never flipped back on
 * so tab navigations don't flash the full-page loader again.
 */
export function useSessionGate() {
  const live = authClient.useSession();
  const [session, setSession] = useState<SessionData | null>(
    () => live.data ?? cachedSession,
  );
  const [isPending, setIsPending] = useState(() => {
    if (live.data || cachedSession || resolvedOnce) return false;
    return live.isPending;
  });

  useEffect(() => {
    if (resolvedOnce && (live.data || cachedSession)) {
      setIsPending(false);
      return;
    }

    let active = true;

    authClient
      .getSession()
      .then((result) => {
        if (!active) return;
        const next = (result.data as SessionData | null) ?? null;
        cachedSession = next;
        resolvedOnce = true;
        setSession(next);
        setIsPending(false);
      })
      .catch(() => {
        if (!active) return;
        cachedSession = null;
        resolvedOnce = true;
        setSession(null);
        setIsPending(false);
      });

    const timeout = window.setTimeout(() => {
      if (!active) return;
      resolvedOnce = true;
      setIsPending(false);
    }, 4000);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (live.data) {
      cachedSession = live.data;
      resolvedOnce = true;
      setSession(live.data);
      setIsPending(false);
      return;
    }
    if (!live.isPending) {
      // Only clear session when we know the live query finished empty —
      // never while a background refetch is pending with a cached user.
      if (!cachedSession) {
        setSession(null);
      }
      resolvedOnce = true;
      setIsPending(false);
    }
  }, [live.data, live.isPending]);

  return {
    session,
    user: session?.user,
    isPending,
    live,
  };
}

/** Seed the gate right after sign-in so protected layouts don't bounce to /login. */
export function seedSessionGateCache(session: SessionData | null) {
  cachedSession = session;
  resolvedOnce = true;
}

/** Call after logout so the next visit re-runs the auth gate. */
export function clearSessionGateCache() {
  cachedSession = null;
  resolvedOnce = false;
  clearAuthToken();
}
