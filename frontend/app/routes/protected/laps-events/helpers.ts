import type { AssociationEvent } from "@/types";
import type { EventDraft, Meridiem } from "./types";

export function to24HourTime(hour12: string, minute: string, meridiem: Meridiem) {
  const hour = Number.parseInt(hour12, 10);
  const mins = minute.padStart(2, "0");
  if (!Number.isFinite(hour) || hour < 1 || hour > 12) return `09:${mins}`;
  let h24 = hour % 12;
  if (meridiem === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${mins}`;
}

export function toIsoFromParts(
  date: string,
  hour12: string,
  minute: string,
  meridiem: Meridiem,
) {
  if (!date) return "";
  const time = to24HourTime(hour12, minute, meridiem);
  const stamp = `${date}T${time}`;
  const parsed = new Date(stamp);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString();
}

export function startOfDay(value: Date) {
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  return day;
}

export function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

export function statusTone(
  status: AssociationEvent["status"],
): "success" | "warning" | "danger" | "neutral" {
  if (status === "published") return "success";
  if (status === "scheduled") return "warning";
  if (status === "draft") return "warning";
  if (status === "cancelled") return "danger";
  return "neutral";
}

/** Default programme length when endAt is missing (2 hours). */
const DEFAULT_EVENT_MS = 2 * 60 * 60 * 1000;

export function eventWindow(event: AssociationEvent) {
  const start = new Date(event.startAt);
  if (Number.isNaN(start.getTime())) {
    return { start: null as Date | null, end: null as Date | null };
  }
  const end = event.endAt ? new Date(event.endAt) : new Date(start.getTime() + DEFAULT_EVENT_MS);
  if (Number.isNaN(end.getTime())) {
    return { start, end: new Date(start.getTime() + DEFAULT_EVENT_MS) };
  }
  return { start, end: end < start ? new Date(start.getTime() + DEFAULT_EVENT_MS) : end };
}

/**
 * Day color signal:
 * green ongoing → yellow coming up → red cancelled only.
 */
export function calendarDaySignal(
  events: AssociationEvent[],
  now: Date = new Date(),
): "upcoming" | "ongoing" | "cancelled" | null {
  const relevant = events.filter((event) => event.status !== "draft");
  if (relevant.length === 0) return null;

  const live = relevant.filter((event) => event.status !== "cancelled");
  const hasOngoing = live.some((event) => {
    const { start, end } = eventWindow(event);
    if (!start || !end) return false;
    return start.getTime() <= now.getTime() && now.getTime() <= end.getTime();
  });
  if (hasOngoing) return "ongoing";

  const hasUpcoming = live.some((event) => {
    const { start } = eventWindow(event);
    if (!start) return false;
    return start.getTime() > now.getTime();
  });
  if (hasUpcoming) return "upcoming";

  if (relevant.some((event) => event.status === "cancelled")) return "cancelled";
  return null;
}

export function splitDateTime(value?: string | null) {
  const when = value ? new Date(value) : new Date(NaN);
  if (Number.isNaN(when.getTime())) {
    return {
      date: "",
      hour: "9",
      minute: "00",
      meridiem: "AM" as Meridiem,
    };
  }
  const h24 = when.getHours();
  const meridiem: Meridiem = h24 >= 12 ? "PM" : "AM";
  let hour12 = h24 % 12;
  if (hour12 === 0) hour12 = 12;
  const snapped = Math.min(55, Math.round(when.getMinutes() / 5) * 5);
  return {
    date: `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, "0")}-${String(when.getDate()).padStart(2, "0")}`,
    hour: String(hour12),
    minute: String(snapped).padStart(2, "0"),
    meridiem,
  };
}

export const emptyDraft: EventDraft = {
  title: "",
  description: "",
  venue: "",
  date: "",
  hour: "9",
  minute: "00",
  meridiem: "AM",
  publishDate: "",
  publishHour: "9",
  publishMinute: "00",
  publishMeridiem: "AM",
  status: "published",
  coverUrl: "",
};

export function draftFromEvent(event: AssociationEvent): EventDraft {
  const start = splitDateTime(event.startAt);
  const publish = splitDateTime(event.publishAt);
  return {
    title: event.title || "",
    description: event.description || "",
    venue: event.venue || "",
    date: start.date,
    hour: start.hour,
    minute: start.minute,
    meridiem: start.meridiem,
    publishDate: publish.date,
    publishHour: publish.hour,
    publishMinute: publish.minute,
    publishMeridiem: publish.meridiem,
    status: event.status || "published",
    coverUrl: event.coverUrl || "",
  };
}