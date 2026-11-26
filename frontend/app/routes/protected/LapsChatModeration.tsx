import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MessageSquareWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listChatReports, resolveChatReport } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";

export function meta() {
  return [{ title: "Chat moderation · LAPS" }];
}

export default function LapsChatModeration() {
  const client = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const reports = useQuery({
    queryKey: ["chat-reports"],
    queryFn: () => listChatReports("open"),
  });
  const resolve = useMutation({
    mutationFn: (input: {
      id: string;
      status: "resolved" | "dismissed";
      restrict?: boolean;
    }) =>
      resolveChatReport(input.id, {
        status: input.status,
        note: notes[input.id],
        restrict: input.restrict,
      }),
    onSuccess: () => {
      toast.success("Report updated");
      client.invalidateQueries({ queryKey: ["chat-reports"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const rows = reports.data ?? [];

  return (
    <DashPage>
      <PageHeader
        title="Chat moderation"
        subtitle="Review open reports, resolve disputes, and restrict chat when needed."
      />

      {reports.isError ? (
        <DashCard delay={40}>
          <p className="text-sm text-destructive">{queryError(reports.error)}</p>
        </DashCard>
      ) : null}

      {reports.isSuccess && rows.length === 0 ? (
        <DashCard delay={40} className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#012360]/10 text-[#012360] dark:bg-white/10 dark:text-foreground">
            <MessageSquareWarning className="size-5" />
          </span>
          <p className="text-sm font-semibold">All clear</p>
          <p className="text-xs text-muted-foreground">No open chat reports.</p>
        </DashCard>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((report, i) => (
          <DashCard key={report._id} delay={60 + i * 40} className="space-y-3">
            <div>
              <p className="text-sm font-semibold tracking-tight">{report.reason}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Reported user {report.reportedUser} · {formatWhen(report.createdAt)}
              </p>
            </div>
            <Input
              placeholder="Resolution note"
              value={notes[report._id] || ""}
              onChange={(event) =>
                setNotes((current) => ({
                  ...current,
                  [report._id]: event.target.value,
                }))
              }
              className="rounded-xl"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="rounded-full"
                onClick={() =>
                  resolve.mutate({ id: report._id, status: "resolved" })
                }
              >
                Resolve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  resolve.mutate({ id: report._id, status: "dismissed" })
                }
              >
                Dismiss
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="rounded-full"
                onClick={() =>
                  resolve.mutate({
                    id: report._id,
                    status: "resolved",
                    restrict: true,
                  })
                }
              >
                Resolve and restrict
              </Button>
            </div>
          </DashCard>
        ))}
      </div>
    </DashPage>
  );
}
