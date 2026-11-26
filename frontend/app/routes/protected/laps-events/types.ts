import type { AssociationEvent } from "@/types";

export type StatusFilter = "all" | AssociationEvent["status"];
export type Meridiem = "AM" | "PM";

export type EventDraft = {
  title: string;
  description: string;
  venue: string;
  date: string;
  hour: string;
  minute: string;
  meridiem: Meridiem;
  publishDate: string;
  publishHour: string;
  publishMinute: string;
  publishMeridiem: Meridiem;
  status: string;
  coverUrl: string;
};

/** Visual marker for programme calendar days */
export type CalendarDaySignal = "upcoming" | "ongoing" | "cancelled";

export type CalendarDay = {
  key: string;
  date: Date;
  label: number;
  inMonth: boolean;
  isToday: boolean;
  count: number;
  events: AssociationEvent[];
  /** Yellow upcoming · green ongoing · red cancelled */
  signal: CalendarDaySignal | null;
};