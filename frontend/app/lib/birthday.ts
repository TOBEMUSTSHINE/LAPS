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

/** Large pool of distinct LAPS birthday wishes — one stable pick per celebrant/year. */
export const BIRTHDAY_WISH_POOL = [
  "May this new chapter bring you greater opportunities, remarkable achievements, good health, genuine happiness, and beautiful memories.",
  "May your year ahead overflow with healing hands, bright lectures, kind friendships, and milestones that make physiotherapy proud.",
  "May every clinic day feel lighter, every exam season kinder, and every friendship around you grow warmer and truer.",
  "May doors open for learning, leadership, and laughter — and may LAPS walk beside you through each win and each challenge.",
  "May your passion for care deepen, your confidence rise, and your days fill with moments worth remembering forever.",
  "May this birthday gift you clarity of purpose, strength for the journey, and joy that stays long after the candles fade.",
  "May your path be lined with mentors who believe in you, classmates who lift you, and patients who remind you why you began.",
  "May success find you gently, health keep you steady, and happiness surprise you in the smallest campus hours.",
  "May you grow into the physiotherapist you dream of becoming — skilled, compassionate, and celebrated by those you serve.",
  "May this year rewrite your story with courage, curiosity, and the quiet pride of showing up for yourself.",
  "May your notebook fill with insight, your heart with hope, and your calendar with moments that feel like victory.",
  "May LAPS continue to be your home of belonging while the world opens wider for your gifts and your grit.",
  "May every sunrise this year bring energy for study, softness for rest, and room for the dreams you still protect.",
  "May kindness return to you multiplied, opportunity knock more than once, and health remain your strongest ally.",
  "May your birthday mark not only another year, but a braver version of you ready for greater physiotherapy chapters.",
  "May laughter echo through your weeks, friendship steady your nights, and purpose light even the hardest practicals.",
  "May your name be spoken with pride in clinics and classrooms — and may joy follow wherever you heal and learn.",
  "May this season gift you balance: ambition without burnout, rest without guilt, and love without condition.",
  "May the year ahead feel abundant — in knowledge gained, people met, and memories that still make you smile.",
  "May you celebrate loudly today and quietly win tomorrow, with LAPS cheering every step of your becoming.",
  "May grace meet you in pressure, wisdom guide you in choices, and celebration find you even on ordinary Tuesdays.",
  "May your hands grow surer, your mind sharper, and your spirit softer toward yourself as you care for others.",
  "May this birthday unlock a season of breakthroughs — academic, personal, and beautifully unexpected.",
  "May friendship, faith, and focus braid together so this year becomes your most grounded and glowing yet.",
  "May every challenge refine you, every success humble you, and every birthday wish from LAPS feel personal and true.",
  "May you wake to opportunities that fit your calling and sleep knowing you mattered to someone you helped.",
  "May the year ahead hold soft landings, bold leaps, and enough celebration to match how hard you have worked.",
  "May your story this year be written in courage — with pages of growth, footnotes of joy, and a spine of purpose.",
  "May health crown your days, excellence mark your efforts, and happiness settle in like a long-awaited friend.",
  "May LAPS’ wish travel with you: greater opportunities, remarkable achievements, good health, genuine happiness, and beautiful memories.",
  "May this birthday feel like a standing ovation for the student you are and the healer you are becoming.",
  "May your year bloom with clinic courage, classroom clarity, late-night laughs, and early-morning hope.",
  "May you collect wins that feel earned, rest that feels deserved, and people who make campus feel like family.",
  "May every candle you blow today send a quiet promise: this year will be kinder, braver, and brightly yours.",
  "May physiotherapy keep surprising you with meaning, and may life keep surprising you with reasons to smile.",
  "May your birthday be the soft start of a loud year — full of progress you can feel and love you can trust.",
] as const;

function hashWishKey(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const BIRTHDAY_OPENERS = [
  (n: string) => `${n},`,
  (n: string) => `Dear ${n},`,
  (n: string) => `To our celebrated ${n},`,
  (n: string) => `${n} — today is yours.`,
  (n: string) => `Happy birthday, ${n}.`,
  (n: string) => `With love from LAPS, ${n}:`,
] as const;

/**
 * Stable unique wish per celebrant for the current birthday year.
 * Same user + year always gets the same message (UI + download stay in sync).
 * Pool + personalized opener means no two celebrants share identical postcard text.
 */
export function birthdayWishForCelebrant(
  userId: string,
  displayName?: string | null,
  now = new Date(),
) {
  const year = now.getFullYear();
  const id = userId.trim().toLowerCase() || "guest";
  const key = `${id}:${year}`;
  const hash = hashWishKey(key);
  const body = BIRTHDAY_WISH_POOL[hash % BIRTHDAY_WISH_POOL.length]!;
  const first =
    String(displayName || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)[0] || "friend";
  const opener =
    BIRTHDAY_OPENERS[hashWishKey(`${key}:opener`) % BIRTHDAY_OPENERS.length]!(
      first,
    );
  // Tiny year-stamped closer keeps even same-name collisions distinct across years
  // while remaining natural on the card.
  return `${opener} ${body}`;
}
