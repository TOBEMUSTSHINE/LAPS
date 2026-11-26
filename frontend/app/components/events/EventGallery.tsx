import { useEffect, useState } from "react";
import { Clock3, LayoutGrid, LayoutList, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatEventWhen } from "@/components/laps/format";
import { cn } from "@/lib/utils";
import type { AssociationEvent } from "@/types";

export type EventViewMode = "grid" | "list";

const STORAGE_KEY = "laps-events-view";

export function useEventViewMode(defaultMode: EventViewMode = "grid") {
  const [view, setView] = useState<EventViewMode>(defaultMode);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "grid" || stored === "list") setView(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const select = (next: EventViewMode) => {
    setView(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  return { view, setView: select };
}

export function EventViewMenu({
  view,
  onChange,
  className,
}: {
  view: EventViewMode;
  onChange: (view: EventViewMode) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-black/8 bg-white/90 p-1 shadow-sm dark:border-white/10 dark:bg-card/80",
        className,
      )}
      role="group"
      aria-label="Event display layout"
    >
      {(
        [
          { id: "grid" as const, label: "Grid", icon: LayoutGrid },
          { id: "list" as const, label: "List", icon: LayoutList },
        ] as const
      ).map((option) => {
        const active = view === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
            )}
          >
            <option.icon className="size-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function EventBanner({
  src,
  title,
  className,
  rounded = "top",
}: {
  src: string;
  title: string;
  className?: string;
  rounded?: "top" | "all" | "left" | "none";
}) {
  const radius =
    rounded === "all"
      ? "rounded-2xl"
      : rounded === "top"
        ? "rounded-t-[22px]"
        : rounded === "left"
          ? "rounded-l-[22px] max-md:rounded-t-[22px] max-md:rounded-l-none"
          : "";

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-slate-900",
        radius,
        className,
      )}
    >
      {/* Cover fills the frame — no letterboxing / empty bands */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 size-full object-cover object-center"
      />
      <span className="sr-only">{title} banner</span>
    </div>
  );
}

function EventMeta({ event }: { event: AssociationEvent }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <Clock3 className="size-3.5 text-primary" />
        {formatEventWhen(event.startAt)}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MapPin className="size-3.5 text-primary" />
        {event.venue?.trim() || "Venue TBA"}
      </span>
    </div>
  );
}

export function EventCardGrid({ event }: { event: AssociationEvent }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-black/6 bg-white shadow-[0_12px_32px_-24px_rgba(15,23,42,0.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(1,35,96,0.35)] dark:border-white/10 dark:bg-card">
      {event.coverUrl ? (
        <EventBanner
          src={event.coverUrl}
          title={event.title}
          className="aspect-16/10 w-full"
          rounded="top"
        />
      ) : (
        <div className="flex aspect-16/10 w-full items-center justify-center rounded-t-[22px] bg-primary/10 text-sm font-medium text-primary">
          LAPS event
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary hover:bg-primary/10">
            {event.status === "published" ? "Programme" : event.status}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatEventWhen(event.startAt)}
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
          {event.title}
        </h3>
        {event.description ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {event.description}
          </p>
        ) : null}
        <div className="mt-auto pt-1">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 text-primary" />
            {event.venue?.trim() || "Venue to be announced"}
          </p>
        </div>
      </div>
    </article>
  );
}

export function EventCardList({
  event,
  featured = false,
}: {
  event: AssociationEvent;
  featured?: boolean;
}) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-[22px] border border-black/6 bg-white shadow-[0_12px_32px_-24px_rgba(15,23,42,0.35)] dark:border-white/10 dark:bg-card",
        featured && "md:min-h-55",
      )}
    >
      <div
        className={cn(
          "grid",
          event.coverUrl
            ? "md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
            : "grid-cols-1",
        )}
      >
        {event.coverUrl ? (
          <EventBanner
            src={event.coverUrl}
            title={event.title}
            className={cn(
              "min-h-45 w-full md:h-full md:min-h-55",
              featured && "min-h-55 md:min-h-65",
            )}
            rounded="left"
          />
        ) : null}
        <div className="flex flex-col justify-center gap-3 p-4 sm:p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            >
              {event.status === "published" ? "Workshop" : event.status}
            </Badge>
          </div>
          <h3
            className={cn(
              "font-semibold tracking-tight text-foreground",
              featured ? "text-xl sm:text-2xl" : "text-lg",
            )}
          >
            {event.title}
          </h3>
          {event.description ? (
            <p
              className={cn(
                "leading-relaxed text-muted-foreground",
                featured ? "line-clamp-3 text-sm" : "line-clamp-2 text-sm",
              )}
            >
              {event.description}
            </p>
          ) : null}
          <EventMeta event={event} />
        </div>
      </div>
    </article>
  );
}

export function EventGallery({
  events,
  view,
  emptyLabel = "No events published yet.",
}: {
  events: AssociationEvent[];
  view: EventViewMode;
  emptyLabel?: string;
}) {
  // Public/student galleries never surface cancelled (or draft/scheduled) programmes.
  const visible = events.filter((event) => event.status === "published");

  if (visible.length === 0) {
    return (
      <div className="rounded-[22px] border border-dashed border-black/10 px-4 py-12 text-center text-sm text-muted-foreground dark:border-white/10">
        {emptyLabel}
      </div>
    );
  }

  if (view === "list") {
    const [featured, ...rest] = visible;
    return (
      <div className="space-y-4">
        <EventCardList event={featured} featured />
        {rest.map((event) => (
          <EventCardList key={event._id} event={event} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {visible.map((event) => (
        <EventCardGrid key={event._id} event={event} />
      ))}
    </div>
  );
}
