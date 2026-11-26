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
import { Clock3, MapPin } from "lucide-react";
import { statusTone } from "./helpers";
import type { StatusFilter } from "./types";

const COPY: Record<
  StatusFilter,
  { title: string; subtitle: string }
> = {
  all: {
    title: "All programmes",
    subtitle: "Every draft, scheduled, published, and cancelled event.",
  },
  published: {
    title: "Published programmes",
    subtitle: "Live on the public calendar and student dashboards.",
  },
  scheduled: {
    title: "Scheduled (pending)",
    subtitle: "Waiting to auto-publish — not visible publicly yet.",
  },
  draft: {
    title: "Draft programmes",
    subtitle: "Saved privately. Publish or schedule when ready.",
  },
  cancelled: {
    title: "Cancelled programmes",
    subtitle: "Removed from the public landing page and student feeds.",
  },
};

function filterRows(rows: AssociationEvent[], filter: StatusFilter) {
  if (filter === "all") return rows;
  return rows.filter((event) => event.status === filter);
}

export default function EventsStatusModal({
  filter,
  open,
  onOpenChange,
  events,
}: {
  filter: StatusFilter | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: AssociationEvent[];
}) {
  const active = filter ?? "all";
  const copy = COPY[active];
  const rows = filterRows(events, active).sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(88vh,720px)] w-[calc(100%-1.5rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl">
        <DialogHeader className="space-y-1 border-b border-black/6 px-5 py-4 text-left dark:border-white/10">
          <DialogTitle className="text-lg font-semibold tracking-tight">
            {copy.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {copy.subtitle} · {rows.length} shown
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4 sm:px-5">
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F6F9] px-4 py-10 text-center dark:bg-white/4">
              <p className="text-sm font-semibold">Nothing here yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {active === "all"
                  ? "Create a programme to get started."
                  : `No ${active} programmes right now.`}
              </p>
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
                    className="h-24 w-full object-cover"
                  />
                ) : null}
                <div className="space-y-2 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {event.title}
                      </p>
                      {event.description ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {event.description}
                        </p>
                      ) : null}
                    </div>
                    <StatusPill tone={statusTone(event.status)}>
                      {event.status === "scheduled"
                        ? "pending"
                        : event.status}
                    </StatusPill>
                  </div>
                  <div className="space-y-1 text-[11px] text-muted-foreground">
                    <p className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5 shrink-0" />
                      {formatEventWhen(event.startAt)}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0" />
                      {event.venue || "Venue TBA"}
                    </p>
                    {event.status === "scheduled" && event.publishAt ? (
                      <p className="font-medium text-amber-700 dark:text-amber-300">
                        Auto-publishes {formatEventWhen(event.publishAt)}
                      </p>
                    ) : null}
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
