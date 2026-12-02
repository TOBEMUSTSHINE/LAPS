import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { EyeOff, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listComplaints, updateComplaint } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import type { Complaint, ComplaintCategory, ComplaintStatus } from "@/types";

export function meta() {
  return [{ title: "Anonymous complaints · LAPS" }];
}

const statuses: ComplaintStatus[] = [
  "new",
  "reviewing",
  "resolved",
  "dismissed",
];

const categories: Array<ComplaintCategory | "all"> = [
  "all",
  "academics",
  "welfare",
  "facilities",
  "leadership",
  "harassment",
  "other",
];

export default function LapsComplaints() {
  const client = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const complaints = useQuery({
    queryKey: ["complaints", statusFilter, categoryFilter],
    queryFn: () =>
      listComplaints({ status: statusFilter, category: categoryFilter }),
  });

  const update = useMutation({
    mutationFn: (input: { id: string; status: ComplaintStatus }) =>
      updateComplaint(input.id, {
        status: input.status,
        adminNote: notes[input.id],
      }),
    onSuccess: () => {
      toast.success("Complaint updated");
      client.invalidateQueries({ queryKey: ["complaints"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Anonymous complaints
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <EyeOff className="size-3.5" />
            Student identities are hidden by design — review the message only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category === "all" ? "All categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-[#012360]/10 bg-[#012360]/[0.04] px-3.5 py-3 text-sm text-[#012360]">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        <p>
          Each submission arrives without name, matric number, email, or profile.
          Handle concerns with care — students trusted LAPS with privacy.
        </p>
      </div>

      {complaints.isError ? (
        <p className="text-sm text-destructive">{queryError(complaints.error)}</p>
      ) : null}

      {complaints.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading complaints…</p>
      ) : null}

      {!complaints.isLoading && (complaints.data ?? []).length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No anonymous complaints in this filter yet.
          </CardContent>
        </Card>
      ) : null}

      {(complaints.data ?? []).map((item: Complaint) => (
        <Card key={item._id}>
          <CardContent className="space-y-3 py-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium capitalize">
                  Anonymous student · {item.category}
                </p>
                {item.subject ? (
                  <p className="text-muted-foreground">{item.subject}</p>
                ) : null}
              </div>
              <Badge className="capitalize">{item.status}</Badge>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed">{item.message}</p>
            <p className="text-xs text-muted-foreground">
              {formatWhen(item.createdAt)}
            </p>
            <Textarea
              placeholder="Internal note (not shown to the student)"
              value={notes[item._id] ?? item.adminNote ?? ""}
              onChange={(event) =>
                setNotes((current) => ({
                  ...current,
                  [item._id]: event.target.value,
                }))
              }
            />
            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant="outline"
                  className="capitalize"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ id: item._id, status })}
                >
                  {status}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
