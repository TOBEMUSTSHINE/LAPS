import { Button } from "@/components/ui/button";
import { DashCard, StatusPill } from "@/components/dashboard/shell";
import type { Election } from "@/types";
import { cn } from "@/lib/utils";
import type { LapsElectionsPage } from "./useLapsElectionsPage";

export default function ElectionsList({ page }: { page: LapsElectionsPage }) {
  const { elections, selected, setSelected, open, close, remove } = page;

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Your elections</h2>
          <p className="text-xs text-muted-foreground">
            Open, close, or dive into rules & candidates.
          </p>
        </div>
      </div>

      {elections.isLoading && (elections.data ?? []).length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-3xl bg-muted/60"
            />
          ))}
        </div>
      ) : (elections.data ?? []).length === 0 ? (
        <DashCard className="py-12 text-center">
          <p className="text-sm font-semibold">No elections yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Create your first draft above.
          </p>
        </DashCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(elections.data ?? []).map((election: Election, index) => {
            const active = selected === election._id;
            return (
              <DashCard
                key={election._id}
                className={cn(
                  "election-rise space-y-3 transition duration-300",
                  active && "border-primary/40 ring-2 ring-primary/20",
                )}
                delay={index * 45}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{election.title}</p>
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
                    variant={active ? "default" : "outline"}
                    className="rounded-full"
                    onClick={() => setSelected(election._id)}
                  >
                    Manage
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => open.mutate(election._id)}
                  >
                    Open
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="rounded-full"
                    onClick={() => close.mutate(election._id)}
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
                        remove.mutate(election._id);
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </DashCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
