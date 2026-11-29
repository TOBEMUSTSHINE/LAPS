import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listLevelChanges, reviewLevelChange } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";

export default function LevelChangeQueue() {
  const client = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const queue = useQuery({
    queryKey: ["level-changes", "pending"],
    queryFn: () => listLevelChanges("pending"),
  });

  const review = useMutation({
    mutationFn: ({
      id,
      decision,
      note,
    }: {
      id: string;
      decision: "approve" | "reject";
      note?: string;
    }) => reviewLevelChange(id, { decision, note }),
    onSuccess: (_, vars) => {
      toast.success(
        vars.decision === "approve" ? "Level updated" : "Request rejected",
      );
      client.invalidateQueries({ queryKey: ["level-changes"] });
      client.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const rows = queue.data ?? [];

  return (
    <DashCard delay={20} className="p-3! sm:p-4!">
      <div className="mb-2 flex items-start gap-2 sm:mb-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#012360]/10 text-[#012360] dark:bg-white/10 dark:text-foreground sm:size-9 sm:rounded-2xl">
          <GraduationCap className="size-3.5 sm:size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-sm font-semibold leading-snug">
              Level change requests
            </h2>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#e7edf5] px-2 py-0.5 text-[10px] font-semibold text-[#012360] dark:bg-white/10 dark:text-foreground sm:text-[11px]">
              <span className="tabular-nums">{rows.length}</span>
              pending
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">
            Approve promotions so AI Study packs stay level-accurate
          </p>
        </div>
      </div>

      {queue.isLoading ? (
        <p className="py-3 text-center text-xs text-muted-foreground sm:text-sm">
          Loading requests…
        </p>
      ) : null}

      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row._id}
            className="rounded-2xl border bg-muted/30 p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {row.student?.name || "Student"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {row.fromLevel} → {row.toLevel}
                  {row.student?.matricNumber
                    ? ` · ${row.student.matricNumber}`
                    : ""}
                </p>
                {row.note ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Note: {row.note}
                  </p>
                ) : null}
              </div>
            </div>
            <Input
              className="mt-2 h-9 rounded-full text-xs"
              placeholder="Rejection note (required to reject)"
              value={notes[row._id] || ""}
              onChange={(event) =>
                setNotes((current) => ({
                  ...current,
                  [row._id]: event.target.value,
                }))
              }
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                className="rounded-full"
                disabled={review.isPending}
                onClick={() =>
                  review.mutate({ id: row._id, decision: "approve" })
                }
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className={cn("rounded-full")}
                disabled={review.isPending}
                onClick={() =>
                  review.mutate({
                    id: row._id,
                    decision: "reject",
                    note: notes[row._id],
                  })
                }
              >
                Reject
              </Button>
            </div>
          </div>
        ))}
        {!queue.isLoading && rows.length === 0 ? (
          <p className="py-2.5 text-center text-xs text-muted-foreground sm:py-3 sm:text-sm">
            No pending level changes.
          </p>
        ) : null}
      </div>
    </DashCard>
  );
}
