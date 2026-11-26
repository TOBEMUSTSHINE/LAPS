/** Normalize and validate Nigerian mobile numbers to E.164 (+234…). */
export function normalizeNigerianPhone(input: string): string | null {
  if (!input || typeof input !== "string") return null;
  let digits = input.replace(/\D/g, "");

  if (digits.startsWith("234") && digits.length === 13) {
    digits = `0${digits.slice(3)}`;
  }
  if (digits.startsWith("2340") && digits.length === 14) {
    digits = digits.slice(3);
  }

  // 11 digits: 07xx / 08xx / 09xx
  if (!/^0[789]\d{9}$/.test(digits)) return null;
  return `+234${digits.slice(1)}`;
}

export function isNigerianPhone(input: string) {
  return Boolean(normalizeNigerianPhone(input));
}

/** Stable unique key: 234XXXXXXXXXX (no +, no leading 0). */
export function phoneKeyFromInput(input: string): string | null {
  const normalized = normalizeNigerianPhone(input);
  if (!normalized) return null;
  return normalized.slice(1);
}

/** All common stored forms for the same Nigerian number (for unique checks). */
export function phoneLookupVariants(input: string): string[] {
  const normalized = normalizeNigerianPhone(input);
  if (!normalized) {
    const trimmed = input.trim();
    return trimmed ? [trimmed] : [];
  }
  const local = `0${normalized.slice(4)}`;
  const intlDigits = normalized.slice(1);
  return [
    ...new Set([
      normalized,
      local,
      intlDigits,
      input.trim(),
      input.replace(/\s+/g, ""),
    ]),
  ];
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
