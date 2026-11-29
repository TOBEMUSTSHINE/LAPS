export function formatWhen(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function ordinalDay(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** e.g. 18th, Nov, 2026 */
export function formatOrdinalDate(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = ordinalDay(date.getDate());
  const month = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day}, ${month}, ${year}`;
}

/** e.g. 29th Nov 2026, 4:20 PM */
export function formatEventWhen(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = ordinalDay(date.getDate());
  const month = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const meridiem = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${meridiem}`;
}

export function wordCount(text?: string | null) {
  if (!text?.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const EVENT_DESCRIPTION_MAX_WORDS = 400;

export function money(amount?: number, currency = "NGN") {
  const code = (currency || "NGN").toUpperCase();
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: code,
      currencyDisplay: "symbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount ?? 0);
  } catch {
    const symbol = code === "NGN" ? "₦" : code;
    return `${symbol}${(amount ?? 0).toLocaleString("en-NG", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }
}

export function queryError(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

export type BodySegment = { type: "text" | "em"; value: string };

const EMPHASIS_RE = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;

/** Mask `*emphasis*` / `**emphasis**` so word-chunking does not split markers. */
function maskEmphasis(block: string): { masked: string; holds: string[] } {
  const holds: string[] = [];
  const masked = block.replace(EMPHASIS_RE, (match) => {
    const id = holds.length;
    holds.push(match);
    return `__EM${id}__`;
  });
  return { masked, holds };
}

function unmaskEmphasis(text: string, holds: string[]): string {
  return text.replace(/__EM(\d+)__/g, (_, index) => holds[Number(index)] ?? "");
}

/**
 * Split article body into readable paragraphs of about `maxWords` each.
 * Keeps author blank-line breaks; long blocks are chunked near sentence ends.
 * Emphasis markers (`*phrase*`) are preserved across chunks.
 */
export function paragraphsFromBody(body: string, maxWords = 70): string[] {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n{2,}/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const source =
    blocks.length > 0
      ? blocks
      : [normalized.replace(/\s+/g, " ").trim()].filter(Boolean);

  const out: string[] = [];
  for (const block of source) {
    const { masked, holds } = maskEmphasis(block);
    const words = masked.split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) {
      out.push(unmaskEmphasis(words.join(" "), holds));
      continue;
    }

    let i = 0;
    while (i < words.length) {
      let end = Math.min(i + maxWords, words.length);
      if (end < words.length) {
        const floor = i + Math.max(24, Math.floor(maxWords * 0.55));
        for (let j = end - 1; j >= floor; j -= 1) {
          const probe = unmaskEmphasis(words[j] ?? "", holds);
          if (/[.!?]["')\]]*$/.test(probe)) {
            end = j + 1;
            break;
          }
        }
      }
      out.push(unmaskEmphasis(words.slice(i, end).join(" "), holds));
      i = end;
    }
  }
  return out;
}

/** Turn `*phrase*` / `**phrase**` into emphasis segments for yellow highlights. */
export function emphasizeSegments(text: string): BodySegment[] {
  const segments: BodySegment[] = [];
  let last = 0;
  const re = new RegExp(EMPHASIS_RE.source, "g");
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > last) {
      segments.push({ type: "text", value: text.slice(last, index) });
    }
    segments.push({
      type: "em",
      value: match[1] ?? match[2] ?? "",
    });
    last = index + match[0].length;
  }
  if (last < text.length) {
    segments.push({ type: "text", value: text.slice(last) });
  }
  return segments.length ? segments : [{ type: "text", value: text }];
}

export const ACADEMIC_LEVELS = [
  "100 Level",
  "200 Level",
  "300 Level",
  "400 Level",
  "500 Level",
  "600 Level",
];
