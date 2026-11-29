import { useState } from "react";
import { Ban, CalendarDays, Clock3, Filter, Timer } from "lucide-react";
import { KpiCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import EventsStatusModal from "./EventsStatusModal";
import type { StatusFilter } from "./types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<
  LapsEventsPage,
  | "allEvents"
  | "upcoming"
  | "published"
  | "scheduled"
  | "drafts"
  | "cancelled"
  | "filter"
  | "setFilter"
>;

export function EventsKpiRow({
  allEvents,
  upcoming,
  published,
  scheduled,
  drafts,
  cancelled,
  filter,
  setFilter,
}: Props) {
  const [modalFilter, setModalFilter] = useState<StatusFilter | null>(null);

  const select = (next: StatusFilter) => {
    setFilter(next);
    setModalFilter(next);
    document
      .getElementById("programme-list")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cards: {
    key: StatusFilter;
    label: string;
    value: number;
    hint: string;
    icon: typeof CalendarDays;
    accent?: boolean;
    tone?: "neutral" | "up" | "down";
    delay: number;
  }[] = [
    {
      key: "all",
      label: "All programmes",
      value: allEvents.length,
      hint: `${upcoming.length} upcoming`,
      icon: CalendarDays,
      accent: true,
      delay: 40,
    },
    {
      key: "published",
      label: "Published",
      value: published.length,
      hint: "Live on the calendar",
      icon: Clock3,
      tone: "up",
      delay: 80,
    },
    {
      key: "scheduled",
      label: "Pending",
      value: scheduled.length,
      hint: "Auto-publish queued",
      icon: Timer,
      tone: scheduled.length ? "up" : "neutral",
      delay: 100,
    },
    {
      key: "draft",
      label: "Drafts",
      value: drafts.length,
      hint: "Not visible yet",
      icon: Filter,
      delay: 120,
    },
    {
      key: "cancelled",
      label: "Cancelled",
      value: cancelled.length,
      hint: "Hidden from public",
      icon: Ban,
      tone: cancelled.length ? "down" : "neutral",
      delay: 160,
    },
  ];

  return (
    <>
      <div className="-mx-3 flex min-w-0 gap-2 overflow-x-auto px-3 pb-0.5 [-ms-overflow-style:none] scrollbar-none snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-2 sm:overflow-visible sm:px-0 sm:pb-0 sm:snap-none lg:grid-cols-5 [&::-webkit-scrollbar]:hidden">
        {cards.map((card) => {
          const active = filter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => select(card.key)}
              aria-pressed={active}
              className={cn(
                "w-[8.75rem] shrink-0 snap-start text-left outline-none transition sm:w-auto sm:min-w-0 sm:flex-1",
                "rounded-[20px] focus-visible:ring-2 focus-visible:ring-primary/35",
              )}
            >
              <KpiCard
                accent={card.accent}
                icon={card.icon}
                label={card.label}
                value={card.value}
                hint={card.hint}
                tone={card.tone}
                delay={card.delay}
                className={cn(
                  "w-full transition duration-200 hover:-translate-y-0.5",
                  active &&
                    (card.accent
                      ? "ring-2 ring-white/70 ring-offset-2 ring-offset-transparent"
                      : "ring-2 ring-primary/30"),
                )}
              />
            </button>
          );
        })}
      </div>

      <EventsStatusModal
        filter={modalFilter}
        open={modalFilter !== null}
        onOpenChange={(open) => {
          if (!open) setModalFilter(null);
        }}
        events={allEvents}
      />
    </>
  );
}
