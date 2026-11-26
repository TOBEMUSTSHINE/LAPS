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
    <DashCard delay={20} className="p-4!">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-[#012360]/10 text-[#012360] dark:bg-white/10 dark:text-foreground">
            <GraduationCap className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Level change requests</h2>
            <p className="text-xs text-muted-foreground">
              Approve promotions so AI Study packs stay level-accurate
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#e7edf5] px-2.5 py-1 text-[11px] font-bold text-[#012360] dark:bg-white/10 dark:text-foreground">
          {rows.length} pending
        </span>
      </div>

      {queue.isLoading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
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
          <p className="py-6 text-center text-sm text-muted-foreground">
            No pending level changes.
          </p>
        ) : null}
      </div>
    </DashCard>
  );
}
