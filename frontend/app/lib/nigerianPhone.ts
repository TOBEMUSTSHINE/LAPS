/** Normalize Nigerian mobiles to E.164 (+234…). Returns null if invalid. */
export function normalizeNigerianPhone(input: string): string | null {
  if (!input || typeof input !== "string") return null;
  // Internal uniqueness remaps look like +234…#dup-abc123 — strip for display/dial.
  const withoutDup = input.split("#")[0]?.trim() || input;
  let digits = withoutDup.replace(/\D/g, "");

  if (digits.startsWith("234") && digits.length === 13) {
    digits = `0${digits.slice(3)}`;
  }
  if (digits.startsWith("2340") && digits.length === 14) {
    digits = digits.slice(3);
  }

  if (!/^0[789]\d{9}$/.test(digits)) return null;
  return `+234${digits.slice(1)}`;
}

export function isNigerianPhone(input: string) {
  return Boolean(normalizeNigerianPhone(input));
}

/** Human-readable phone without internal #dup- suffixes. */
export function displayPhone(input?: string | null) {
  if (!input) return "—";
  const cleaned = input.split("#")[0]?.trim() || input;
  return normalizeNigerianPhone(cleaned) || cleaned;
}

/** `tel:` href for click-to-call, or null if unusable. */
export function phoneTelHref(input?: string | null) {
  if (!input) return null;
  const e164 = normalizeNigerianPhone(input);
  if (e164) return `tel:${e164}`;
  const digits = input.split("#")[0]?.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : null;
}
