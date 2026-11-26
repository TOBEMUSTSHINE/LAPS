/** Anchor year for month/day-only birthdays (leap year so Feb 29 is valid). */
export const BIRTHDAY_ANCHOR_YEAR = 2000;

/** Parse YYYY-MM-DD (or ISO datetime) into local month/day without TZ shifts. */
export function parseBirthdayParts(birthday?: string | null) {
  if (!birthday) return null;
  const raw = String(birthday).trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (
    !year ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    Number.isNaN(year)
  ) {
    return null;
  }
  const probe = new Date(BIRTHDAY_ANCHOR_YEAR, month - 1, day);
  if (probe.getMonth() !== month - 1 || probe.getDate() !== day) {
    return null;
  }
  return { year, month, day };
}

export function isValidBirthdayMonthDay(month: number, day: number) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(BIRTHDAY_ANCHOR_YEAR, month - 1, day);
  return probe.getMonth() === month - 1 && probe.getDate() === day;
}

/** Encode month/day for storage (year is an anchor, never shown). */
export function encodeBirthdayMonthDay(month: number, day: number) {
  if (!isValidBirthdayMonthDay(month, day)) return null;
  return `${BIRTHDAY_ANCHOR_YEAR}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isBirthdayToday(
  birthday?: string | null,
  now = new Date(),
) {
  const parts = parseBirthdayParts(birthday);
  if (!parts) return false;
  return (
    parts.month === now.getMonth() + 1 && parts.day === now.getDate()
  );
}

export function ageFromBirthday(
  birthday?: string | null,
  now = new Date(),
) {
  const parts = parseBirthdayParts(birthday);
  if (!parts) return null;
  // Month/day-only birthdays use the anchor year — age is unknown.
  if (parts.year === BIRTHDAY_ANCHOR_YEAR) return null;
  let age = now.getFullYear() - parts.year;
  const month = now.getMonth() + 1;
  const day = now.getDate();
  if (month < parts.month || (month === parts.month && day < parts.day)) {
    age -= 1;
  }
  return age >= 0 && age < 130 ? age : null;
}

export function formatBirthdayLabel(
  birthday?: string | null,
  now = new Date(),
) {
  const parts = parseBirthdayParts(birthday);
  if (!parts) return null;
  const date = new Date(now.getFullYear(), parts.month - 1, parts.day);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
  });
}

export function daysInMonth(month: number) {
  return new Date(BIRTHDAY_ANCHOR_YEAR, month, 0).getDate();
}

export function birthdayDismissKey(userId: string, now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `laps-birthday-dismiss:${userId}:${y}-${m}-${d}`;
}
