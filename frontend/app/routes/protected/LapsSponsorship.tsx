import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import { listSponsorships, updateSponsorship } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import type { SponsorshipEnquiry } from "@/types";

export function meta() {
  return [{ title: "Sponsorship · LAPS" }];
}

const statuses: SponsorshipEnquiry["status"][] = ["new", "reviewing", "accepted", "declined"];

export default function LapsSponsorship() {
  const client = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const enquiries = useQuery({
    queryKey: ["sponsorship", filter],
    queryFn: () => listSponsorships(filter),
  });
  
  const update = useMutation({
    mutationFn: (input: { id: string; status: SponsorshipEnquiry["status"] }) =>
      updateSponsorship(input.id, { status: input.status, adminNote: notes[input.id] }),
    onSuccess: () => {
      toast.success("Enquiry updated");
      client.invalidateQueries({ queryKey: ["sponsorship"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sponsorship enquiries</h1>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {enquiries.isError && <p className="text-sm text-destructive">{queryError(enquiries.error)}</p>}
      {(enquiries.data ?? []).map((item) => (
        <Card key={item._id}>
          <CardContent className="space-y-2 py-4 text-sm">
            <div className="flex items-center justify-between">
              <p className="font-medium">{item.name} · {item.organization || "Individual"}</p>
              <Badge>{item.status}</Badge>
            </div>
            <p>{item.email} {item.phone ? `· ${item.phone}` : ""}</p>
            <p className="text-muted-foreground">{item.packageInterest}</p>
            <p>{item.message}</p>
            <p className="text-xs text-muted-foreground">{formatWhen(item.createdAt)}</p>
            <Textarea
              placeholder="Internal note"
              value={notes[item._id] ?? item.adminNote ?? ""}
              onChange={(event) => setNotes((current) => ({ ...current, [item._id]: event.target.value }))}
            />
            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => (
                <Button key={status} size="sm" variant="outline" onClick={() => update.mutate({ id: item._id, status })}>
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
