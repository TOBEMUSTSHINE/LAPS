import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getDuesQueue, rejectDues, verifyDues } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";
import { useDuesViewMode } from "@/components/protected/dues/useDuesViewMode";
import type { ViewMode } from "@/components/protected/dues/dues-types";
import { duesStageGridClass } from "@/components/protected/dues/dues-view-grid";
import { ViewMenu } from "@/components/protected/dues/ViewMenu";
import { DuesCard } from "@/components/protected/dues/DuesCard";
import { DuesFilterStats } from "@/components/protected/dues/DuesFilterStats";
import { DuesViewStyles } from "@/components/protected/dues/DuesViewStyles";
import { QrScanPanel } from "@/components/protected/dues/QrScanPanel";

export function meta() {
  return [{ title: "Dues verification · LAPS" }];
}

export default function DuesVerification() {
  const client = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { view, setView } = useDuesViewMode("cards");
  const [animKey, setAnimKey] = useState(0);

  const queue = useQuery({
    queryKey: ["dues-queue", status],
    queryFn: () => getDuesQueue(status),
  });

  const verify = useMutation({
    mutationFn: (id: string) => verifyDues(id, notes[id]),
    onSuccess: () => {
      toast.success("Receipt verified");
      client.invalidateQueries({ queryKey: ["dues-queue"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const reject = useMutation({
    mutationFn: (id: string) => rejectDues(id, notes[id] || ""),
    onSuccess: () => {
      toast.success("Receipt rejected");
      client.invalidateQueries({ queryKey: ["dues-queue"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const items = queue.data ?? [];
  const counts = useMemo(() => {
    const all = items.length;
    const pending = items.filter((i) => i.status === "pending").length;
    const verified = items.filter((i) => i.status === "verified").length;
    return { all, pending, verified };
  }, [items]);

  const changeView = (next: ViewMode) => {
    setView(next);
    setAnimKey((k) => k + 1);
  };

  return (
    <DashPage className="min-w-0 space-y-3 sm:space-y-4">
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Dues verification
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Review transfer receipts and clear membership.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <ViewMenu view={view} onChange={changeView} />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 w-full rounded-full sm:w-38">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["pending", "verified", "rejected", "all"].map((item) => (
                <SelectItem key={item} value={item} className="capitalize">
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DuesFilterStats
        status={status}
        onStatusChange={setStatus}
        counts={counts}
      />

      <QrScanPanel />

      {queue.isError ? (
        <p className="text-sm text-destructive">{queryError(queue.error)}</p>
      ) : null}

      {queue.isLoading && items.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-3xl bg-muted/60"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <DashCard className="flex flex-col items-center gap-2 rounded-3xl! px-4 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground">
            <FileText className="size-5" />
          </span>
          <p className="text-sm font-semibold">No receipts here</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Switch the filter above or wait for students to upload transfer proof.
          </p>
        </DashCard>
      ) : (
        <div
          key={`${view}-${animKey}-${status}`}
          className={cn("dues-view-stage", duesStageGridClass(view))}
        >
          {items.map((item, index) => (
            <DuesCard
              key={item._id}
              item={item}
              index={index}
              view={view}
              note={notes[item._id] || ""}
              onNote={(value) =>
                setNotes((current) => ({ ...current, [item._id]: value }))
              }
              onVerify={() => verify.mutate(item._id)}
              onReject={() => reject.mutate(item._id)}
              busy={verify.isPending || reject.isPending}
            />
          ))}
        </div>
      )}

      <DuesViewStyles />
    </DashPage>
  );
}