import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusPill } from "@/components/dashboard/shell";
import type { Election } from "@/types";
import { cn } from "@/lib/utils";
import type { LapsElectionsPage } from "./useLapsElectionsPage";

export type ElectionStatusFilter = "all" | "draft" | "open" | "closed";

const COPY: Record<
  ElectionStatusFilter,
  { title: string; subtitle: string }
> = {
  all: {
    title: "All elections",
    subtitle: "Every draft, open, and closed election in LAPS.",
  },
  draft: {
    title: "Draft elections",
    subtitle: "Not published yet — finish rules, then open for voting.",
  },
  open: {
    title: "Open elections",
    subtitle: "Live for registration and voting right now.",
  },
  closed: {
    title: "Closed elections",
    subtitle: "Voting has ended. Results stay available to manage.",
  },
};

function filterRows(rows: Election[], filter: ElectionStatusFilter) {
  if (filter === "all") return rows;
  return rows.filter((row) => row.status === filter);
}

export default function ElectionStatusModal({
  filter,
  open,
  onOpenChange,
  page,
}: {
  filter: ElectionStatusFilter | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  page: LapsElectionsPage;
}) {
  const active = filter ?? "all";
  const copy = COPY[active];
  const rows = filterRows(page.elections.data ?? [], active);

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
                  ? "Create a draft election to get started."
                  : `No ${active} elections right now.`}
              </p>
            </div>
          ) : (
            rows.map((election) => {
              const activeRow = page.selected === election._id;
              return (
                <article
                  key={election._id}
                  className={cn(
                    "space-y-3 rounded-2xl bg-[#F4F6F9] p-3.5 dark:bg-white/4",
                    activeRow && "ring-2 ring-primary/25",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {election.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                        {election.description || "No description"}
                      </p>
                    </div>
                    <StatusPill
                      tone={
                        election.status === "open"
                          ? "success"
                          : election.status === "closed"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {election.status}
                    </StatusPill>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {(election.positions?.length ||
                      election.allowedPositions?.length ||
                      0)}{" "}
                    offices ·{" "}
                    {election.requirements?.academicLevels?.length
                      ? election.requirements.academicLevels.join(", ")
                      : "Any level"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant={activeRow ? "default" : "outline"}
                      className="rounded-full"
                      onClick={() => {
                        page.setSelected(election._id);
                        onOpenChange(false);
                      }}
                    >
                      Manage
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => page.open.mutate(election._id)}
                    >
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="rounded-full"
                      onClick={() => page.close.mutate(election._id)}
                    >
                      Close
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-full text-destructive"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete “${election.title}”? This removes candidates and ballots.`,
                          )
                        ) {
                          page.remove.mutate(election._id);
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
