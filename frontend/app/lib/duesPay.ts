/** Canonical landing page encoded in dues QR codes. */
export const DUES_PAY_PATH = "/pay";

export function getDuesPayUrl() {
  if (typeof window === "undefined") return DUES_PAY_PATH;
  return `${window.location.origin}${DUES_PAY_PATH}`;
}

/** Only allow same-app relative redirects after login. */
export function safeAppPath(raw: string | null | undefined, fallback: string) {
  if (!raw) return fallback;
  const path = raw.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("://")) {
    return fallback;
  }
  return path;
}

export const DUES_UPLOAD_PATH = "/app/dues?upload=1";
