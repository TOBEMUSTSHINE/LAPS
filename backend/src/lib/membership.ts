/** Canonical department allowlist for student self-registration / login. */
export const ALLOWED_STUDENT_DEPARTMENTS = ["Physiotherapy"] as const;

export type AllowedStudentDepartment =
  (typeof ALLOWED_STUDENT_DEPARTMENTS)[number];

export function normalizeDepartment(value?: string | null) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

export function isAllowedStudentDepartment(value?: string | null) {
  const normalized = normalizeDepartment(value).toLowerCase();
  if (!normalized) return false;
  return ALLOWED_STUDENT_DEPARTMENTS.some(
    (item) => item.toLowerCase() === normalized,
  );
}

/** Canonical casing for storage when allowed. */
export function canonicalizeDepartment(value?: string | null) {
  const normalized = normalizeDepartment(value);
  const hit = ALLOWED_STUDENT_DEPARTMENTS.find(
    (item) => item.toLowerCase() === normalized.toLowerCase(),
  );
  return hit ?? normalized;
}

export const ACADEMIC_LEVELS = [
  "100 Level",
  "200 Level",
  "300 Level",
  "400 Level",
  "500 Level",
  "600 Level",
] as const;

export function isValidAcademicLevel(value?: string | null) {
  const raw = String(value || "").trim();
  return (ACADEMIC_LEVELS as readonly string[]).includes(raw);
}

export const LOCK_AFTER_ATTEMPTS = 3;
export const LOCK_MS_TIER_1 = 5 * 60 * 1000;
export const LOCK_MS_TIER_2 = 10 * 60 * 1000;

/** Tier 0 → next lock 5m; tier ≥1 → next lock 10m. */
export function lockDurationMs(lockTier: number) {
  return lockTier >= 1 ? LOCK_MS_TIER_2 : LOCK_MS_TIER_1;
}

export function lockMinutesLabel(ms: number) {
  return Math.max(1, Math.round(ms / 60000));
}
