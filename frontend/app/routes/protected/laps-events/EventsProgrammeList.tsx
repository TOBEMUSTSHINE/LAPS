import { useEffect, useState } from "react";
import { CalendarDays, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { StatusFilter } from "./types";
import { EventProgrammeRow } from "./EventProgrammeRow";
import { ProgrammeLayoutMenu } from "./ProgrammeLayoutMenu";
import {
  PROGRAMME_LAYOUT_KEY,
  type ProgrammeLayout,
} from "./programme-layout-types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<
  LapsEventsPage,
  | "filtered"
  | "filter"
  | "setFilter"
  | "search"
  | "setSearch"
  | "selectedDay"
  | "events"
  | "editingId"
  | "beginEdit"
  | "setStatus"
  | "setDeleteId"
  | "remove"
  | "focusComposer"
>;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Draft" },
  { value: "cancelled", label: "Cancelled" },
];

function readLayout(): ProgrammeLayout {
  if (typeof window === "undefined") return "cards";
  const stored = window.localStorage.getItem(PROGRAMME_LAYOUT_KEY);
  if (stored === "cards" || stored === "grid" || stored === "compact") {
    return stored;
  }
  return "cards";
}

export function EventsProgrammeList({
  filtered,
  filter,
  setFilter,
  search,
  setSearch,
  selectedDay,
  events,
  editingId,
  beginEdit,
  setStatus,
  setDeleteId,
  remove,
  focusComposer,
}: Props) {
  const [layout, setLayout] = useState<ProgrammeLayout>("cards");

  useEffect(() => {
    setLayout(readLayout());
  }, []);

  const changeLayout = (next: ProgrammeLayout) => {
    setLayout(next);
    window.localStorage.setItem(PROGRAMME_LAYOUT_KEY, next);
  };

  return (
    <div id="programme-list" className="scroll-mt-4">
    <DashCard delay={140} className="rounded-3xl! space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-base font-semibold">Programme list</h2>
          <p className="text-xs text-muted-foreground">
            {filtered.length} matching
            {selectedDay ? " · filtered by day" : ""}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:items-end lg:w-auto">
          <ProgrammeLayoutMenu layout={layout} onChange={changeLayout} />
          <div className="flex w-full flex-wrap gap-1.5 sm:justify-end">
            {STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  filter === value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2 rounded-full border border-black/5 bg-muted/50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
        <Search className="size-3.5 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search title, venue, or description…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </label>

      <div
        className={cn(
          "grid gap-2.5",
          layout === "grid" && "sm:grid-cols-2 xl:grid-cols-3",
          layout === "compact" && "gap-2",
        )}
      >
        {filtered.map((event, index) => (
          <EventProgrammeRow
            key={event._id}
            event={event}
            index={index}
            layout={layout}
            editingId={editingId}
            beginEdit={beginEdit}
            setStatus={setStatus}
            setDeleteId={setDeleteId}
            remove={remove}
          />
        ))}

        {events.isLoading ? (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">
            Loading programmes…
          </p>
        ) : null}

        {events.isSuccess && filtered.length === 0 ? (
          <div className="col-span-full rounded-[22px] border border-dashed border-black/10 px-4 py-10 text-center dark:border-white/10">
            <CalendarDays className="mx-auto mb-2 size-8 text-primary/40" />
            <p className="text-sm font-medium">No programmes match</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Adjust filters or create a new event.
            </p>
            <Button
              className="mt-4 rounded-full"
              size="sm"
              onClick={focusComposer}
            >
              <Plus className="size-3.5" />
              New event
            </Button>
          </div>
        ) : null}
      </div>
    </DashCard>
    </div>
  );
}
