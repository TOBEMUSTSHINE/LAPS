import { type CSSProperties, useState } from "react";
import { Button } from "@/components/ui/button";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { AssociationEvent } from "@/types";
import EventsDayModal from "./EventsDayModal";
import type { CalendarDay, CalendarDaySignal } from "./types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<
  LapsEventsPage,
  "monthLabel" | "selectedDay" | "setSelectedDay" | "calendarDays"
>;

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const SIGNAL_STYLE: Record<
  CalendarDaySignal,
  { cell: string; count: string; label: string; swatch: string }
> = {
  upcoming: {
    label: "Coming up",
    swatch: "bg-[#E8A317]",
    cell: "bg-[#E8A317] text-[#1a1200] shadow-[0_10px_22px_-12px_rgba(232,163,23,0.7)] hover:bg-[#f0b42e]",
    count: "text-[#1a1200]/80",
  },
  ongoing: {
    label: "Ongoing",
    swatch: "bg-emerald-500",
    cell: "bg-emerald-500 text-white shadow-[0_10px_22px_-12px_rgba(16,185,129,0.65)] hover:bg-emerald-600",
    count: "text-white/90",
  },
  cancelled: {
    label: "Cancelled",
    swatch: "bg-rose-500",
    cell: "bg-rose-500 text-white shadow-[0_10px_22px_-12px_rgba(244,63,94,0.65)] hover:bg-rose-600",
    count: "text-white/90",
  },
};

function dayLabel(day: CalendarDay) {
  return day.date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function EventsCalendarCard({
  monthLabel,
  selectedDay,
  setSelectedDay,
  calendarDays,
}: Props) {
  const [dayModal, setDayModal] = useState<{
    signal: CalendarDaySignal;
    label: string;
    events: AssociationEvent[];
  } | null>(null);

  return (
    <>
      <DashCard delay={100} className="rounded-3xl!">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              {monthLabel}
            </h2>
            <p className="text-xs text-muted-foreground">
              Tap a coloured day for details · any day filters the list
            </p>
          </div>
          {selectedDay ? (
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={() => setSelectedDay(null)}
            >
              Clear day filter
            </Button>
          ) : null}
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {(Object.keys(SIGNAL_STYLE) as CalendarDaySignal[]).map((key) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className={cn("size-2.5 rounded-full", SIGNAL_STYLE[key].swatch)}
              />
              {SIGNAL_STYLE[key].label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#012360]" />
            Selected
          </span>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((day, index) => {
            const active = selectedDay === day.key;
            const signal = day.signal;
            const signalStyle = signal ? SIGNAL_STYLE[signal] : null;

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => {
                  if (signal) {
                    setDayModal({
                      signal,
                      label: dayLabel(day),
                      events: day.events,
                    });
                  }
                  setSelectedDay((current) =>
                    current === day.key ? null : day.key,
                  );
                }}
                className={cn(
                  "dash-row-item relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm transition",
                  !day.inMonth && "opacity-40",
                  active &&
                    "bg-[#012360] text-white shadow-[0_12px_28px_-14px_rgba(1,35,96,0.7)] ring-2 ring-[#012360] ring-offset-2 ring-offset-background",
                  !active && signalStyle?.cell,
                  !active &&
                    !signal &&
                    "bg-muted/40 text-foreground hover:bg-muted/70 dark:bg-white/5",
                  day.isToday &&
                    !active &&
                    !signal &&
                    "ring-1 ring-[#012360]/35",
                )}
                style={
                  {
                    ["--dash-delay" as string]: `${80 + index * 8}ms`,
                  } as CSSProperties
                }
              >
                <span className="font-semibold tabular-nums">{day.label}</span>
                {day.count ? (
                  <span
                    className={cn(
                      "mt-0.5 text-[9px] font-semibold tabular-nums",
                      active
                        ? "text-white/85"
                        : signalStyle?.count || "text-primary",
                    )}
                  >
                    {day.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </DashCard>

      <EventsDayModal
        open={Boolean(dayModal)}
        onOpenChange={(open) => {
          if (!open) setDayModal(null);
        }}
        signal={dayModal?.signal ?? null}
        dayLabel={dayModal?.label ?? null}
        events={dayModal?.events ?? []}
      />
    </>
  );
}
