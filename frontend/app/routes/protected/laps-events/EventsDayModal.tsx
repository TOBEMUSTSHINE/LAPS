import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusPill } from "@/components/dashboard/shell";
import { formatEventWhen, formatWhen } from "@/components/laps/format";
import type { AssociationEvent } from "@/types";
import { Ban, CalendarClock, Clock3, MapPin, Radio } from "lucide-react";
import { eventWindow, statusTone } from "./helpers";
import type { CalendarDaySignal } from "./types";

const COPY: Record<
  CalendarDaySignal,
  {
    title: string;
    subtitle: (dayLabel: string | null, count: number) => string;
    icon: typeof Ban;
    iconClass: string;
  }
> = {
  upcoming: {
    title: "Coming up",
    subtitle: (dayLabel, count) =>
      dayLabel
        ? `${count} upcoming on ${dayLabel}`
        : "Programmes scheduled to start later.",
    icon: CalendarClock,
    iconClass: "bg-[#E8A317]/20 text-[#8a5a00]",
  },
  ongoing: {
    title: "Ongoing programmes",
    subtitle: (dayLabel, count) =>
      dayLabel
        ? `${count} ongoing on ${dayLabel}`
        : "Programmes happening right now.",
    icon: Radio,
    iconClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  cancelled: {
    title: "Cancelled programmes",
    subtitle: (dayLabel, count) =>
      dayLabel
        ? `${count} cancelled on ${dayLabel}. Not shown on the public site.`
        : "Cancelled events are hidden from the public landing page.",
    icon: Ban,
    iconClass: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
  },
};

function matchSignal(
  event: AssociationEvent,
  signal: CalendarDaySignal,
  now: Date,
) {
  if (signal === "cancelled") return event.status === "cancelled";
  if (event.status === "cancelled" || event.status === "draft") return false;

  const { start, end } = eventWindow(event);
  if (!start || !end) return false;

  if (signal === "ongoing") {
    return start.getTime() <= now.getTime() && now.getTime() <= end.getTime();
  }
  return start.getTime() > now.getTime();
}

export default function EventsDayModal({
  open,
  onOpenChange,
  signal,
  dayLabel,
  events,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  signal: CalendarDaySignal | null;
  dayLabel: string | null;
  events: AssociationEvent[];
}) {
  const active = signal ?? "cancelled";
  const copy = COPY[active];
  const Icon = copy.icon;
  const now = new Date();
  const rows = events
    .filter((event) => matchSignal(event, active, now))
    .sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(88vh,720px)] w-[calc(100%-1.5rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl">
        <DialogHeader className="space-y-1 border-b border-black/6 px-5 py-4 text-left dark:border-white/10">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <span
              className={`flex size-8 items-center justify-center rounded-xl ${copy.iconClass}`}
            >
              <Icon className="size-4" />
            </span>
            {copy.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {copy.subtitle(dayLabel, rows.length)}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F6F9] px-4 py-10 text-center text-sm text-muted-foreground dark:bg-white/4">
              No matching programmes on this day.
            </div>
          ) : (
            rows.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-2xl bg-[#F4F6F9] dark:bg-white/4"
              >
                {event.coverUrl ? (
                  <img
                    src={event.coverUrl}
                    alt=""
                    className="h-28 w-full object-cover"
                  />
                ) : null}
                <div className="space-y-2 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold tracking-tight">
                      {event.title}
                    </h3>
                    <StatusPill tone={statusTone(event.status)}>
                      {event.status === "scheduled"
                        ? "pending"
                        : event.status}
                    </StatusPill>
                  </div>
                  {event.description ? (
                    <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                      {event.description}
                    </p>
                  ) : null}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5 shrink-0" />
                      {active === "cancelled" ? "Was scheduled " : ""}
                      {formatEventWhen(event.startAt)}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0" />
                      {event.venue || "Venue TBA"}
                    </p>
                    {event.status === "cancelled" ? (
                      <p className="font-medium text-rose-700 dark:text-rose-300">
                        Cancelled{" "}
                        {formatWhen(event.cancelledAt || event.updatedAt)}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
