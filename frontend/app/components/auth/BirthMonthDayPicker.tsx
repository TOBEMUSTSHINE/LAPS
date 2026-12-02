import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  daysInMonth,
  encodeBirthdayMonthDay,
  formatBirthdayLabel,
  parseBirthdayParts,
} from "@/lib/birthday";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * Lay out days using the current calendar year so weekdays match today
 * (e.g. 2 Dec 2026 = Wednesday). Still allow Feb 29 via the leap-year
 * day count used for birthday month/day validation.
 */
function monthCells(month: number, calendarYear: number) {
  const firstWeekday = new Date(calendarYear, month - 1, 1).getDay();
  const total = daysInMonth(month);
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= total; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function CalendarGrid({
  value,
  onChange,
  tone = "light",
}: {
  value: string;
  onChange: (next: string) => void;
  tone?: "light" | "glass";
}) {
  const parts = parseBirthdayParts(value);
  const calendarYear = new Date().getFullYear();
  const [viewMonth, setViewMonth] = useState(() => parts?.month ?? 1);
  const cells = useMemo(
    () => monthCells(viewMonth, calendarYear),
    [viewMonth, calendarYear],
  );
  const glass = tone === "glass";

  const selectDay = (day: number) => {
    const encoded = encodeBirthdayMonthDay(viewMonth, day);
    if (!encoded) return;
    onChange(encoded);
  };

  const shiftMonth = (delta: number) => {
    setViewMonth((current) => {
      const next = current + delta;
      if (next < 1) return 12;
      if (next > 12) return 1;
      return next;
    });
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(
            "rounded-full",
            glass && "text-white hover:bg-white/15 hover:text-white",
          )}
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <p
          className={cn(
            "text-sm font-semibold tracking-tight",
            glass ? "text-white" : "text-[#012360]",
          )}
        >
          {MONTH_NAMES[viewMonth - 1]} {calendarYear}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(
            "rounded-full",
            glass && "text-white hover:bg-white/15 hover:text-white",
          )}
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div
        className={cn(
          "mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide",
          glass ? "text-white/45" : "text-muted-foreground",
        )}
      >
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (day == null) {
            return <span key={`empty-${index}`} className="aspect-square" />;
          }
          const selected = parts?.month === viewMonth && parts.day === day;
          return (
            <button
              key={`${viewMonth}-${day}`}
              type="button"
              onClick={() => selectDay(day)}
              className={cn(
                "aspect-square rounded-xl text-sm font-medium transition",
                selected
                  ? glass
                    ? "bg-[#E8A317] text-[#012360] shadow-[0_10px_22px_-12px_rgba(232,163,23,0.7)]"
                    : "bg-[#012360] text-white shadow-[0_10px_22px_-12px_rgba(1,35,96,0.7)]"
                  : glass
                    ? "text-white hover:bg-white/15"
                    : "text-foreground hover:bg-[#c9d7ec]/70",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BirthMonthDayPicker({
  value,
  onChange,
  label = "Birthday",
  description,
  error,
  disabled,
  className,
  variant = "dialog",
}: {
  value: string;
  onChange: (next: string) => void;
  label?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  /** Inline calendar (register card) or dialog trigger (profile). */
  variant?: "dialog" | "inline";
}) {
  const parts = parseBirthdayParts(value);
  const [open, setOpen] = useState(false);
  const display = formatBirthdayLabel(value) || "Pick month & day";

  if (variant === "inline") {
    return (
      <div className={cn("space-y-2", className)}>
        <CalendarGrid value={value} onChange={onChange} tone="glass" />
        {description ? (
          <p className="text-xs text-white/55">{description}</p>
        ) : null}
        {error ? <p className="text-xs text-[#ffb4b4]">{error}</p> : null}
      </div>
    );
  }

  return (
    <Field
      data-invalid={Boolean(error)}
      className={cn("space-y-1.5", className)}
    >
      {label ? (
        <FieldLabel className="ml-1 text-xs font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
          {label}
        </FieldLabel>
      ) : null}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (disabled) return;
          setOpen(next);
        }}
      >
        <DialogTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex w-full items-center justify-between rounded-2xl border bg-background px-4 py-3.5 text-left text-sm shadow-sm transition outline-none",
              "hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/40",
              error &&
                "border-red-300 focus-visible:ring-red-200 dark:border-red-900",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span
              className={cn(
                "font-medium",
                parts ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {display}
            </span>
            <CalendarDays className="size-4 shrink-0 text-[#012360]/70" />
          </button>
        </DialogTrigger>

        <DialogContent
          showCloseButton={false}
          className="w-[min(100%,22rem)] gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-88"
        >
          <DialogHeader className="border-b px-4 py-3.5">
            <DialogTitle className="text-base font-semibold tracking-tight">
              Choose your birthday
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Month and day only — the calendar uses this year’s weekdays.
            </DialogDescription>
          </DialogHeader>

          <div className="px-3 py-3 sm:px-4">
            <CalendarGrid
              value={value}
              onChange={(next) => {
                onChange(next);
                setOpen(false);
              }}
              tone="light"
            />
          </div>
        </DialogContent>
      </Dialog>

      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}
