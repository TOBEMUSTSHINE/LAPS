/**
 * Defense-in-depth helpers against NoSQL operator injection and unsafe merges.
 */

const DANGEROUS_KEY = /^\$|\./;

/** True if a key looks like a Mongo operator or path injection. */
export function isDangerousMongoKey(key: string) {
  return DANGEROUS_KEY.test(key);
}

/** Strip keys that start with `$` or contain `.` from a plain object (shallow). */
export function stripDangerousKeys<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (isDangerousMongoKey(key)) continue;
    out[key] = value;
  }
  return out as Partial<T>;
}

/** Pick only allowlisted keys from a body object. */
export function pickAllowed<T extends Record<string, unknown>>(
  input: T,
  allowed: readonly string[],
): Record<string, unknown> {
  const allow = new Set(allowed);
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(input)) {
    if (!allow.has(key) || isDangerousMongoKey(key)) continue;
    const value = input[key];
    if (value === undefined) continue;
    out[key] = value;
  }
  return out;
}

/** Escape user text before writing to logs (CRLF / control-char injection). */
export function sanitizeLogValue(value: unknown, max = 200) {
  return String(value ?? "")
    .replace(/[\r\n\x00-\x1f\x7f]/g, " ")
    .trim()
    .slice(0, max);
}
