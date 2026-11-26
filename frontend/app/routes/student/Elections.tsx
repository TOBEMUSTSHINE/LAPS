import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Vote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listElections } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";

export function meta() {
  return [{ title: "Elections · LAPS" }];
}

export default function StudentElections() {
  const elections = useQuery({
    queryKey: ["elections"],
    queryFn: listElections,
  });

  return (
    <DashPage>
      <PageHeader
        title="Elections"
        subtitle="Apply only if your level and membership requirements match what admins set."
      />

      {elections.isError && (
        <p className="text-sm text-destructive">
          {queryError(elections.error)}
        </p>
      )}

      {elections.isLoading && (elections.data ?? []).length === 0 ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-3xl bg-muted/60"
            />
          ))}
        </div>
      ) : null}

      <div className="grid gap-3">
        {(elections.data ?? []).map((election) => {
          const canApply = Boolean(election.eligibility?.canRegister);
          const alreadyHints = election.eligibility?.reasons ?? [];

          return (
            <DashCard key={election._id}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                    <Vote className="size-4" />
                  </span>
                  <div>
                    <h2 className="font-semibold">{election.title}</h2>
                    <p className="text-sm text-muted-foreground">
                      {election.description}
                    </p>
                  </div>
                </div>
                <Badge className="rounded-full capitalize">
                  {election.status}
                </Badge>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">
                {formatWhen(election.startAt)} – {formatWhen(election.endAt)}
              </p>
              {election.eligibility ? (
                <div className="mb-3 space-y-1">
                  <StatusPill tone={canApply ? "success" : "warning"}>
                    {canApply ? "You can apply" : "Cannot apply"}
                  </StatusPill>
                  {!canApply && alreadyHints[0] ? (
                    <p className="text-xs text-muted-foreground">
                      {alreadyHints[0]}
                    </p>
                  ) : null}
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline" className="rounded-full">
                  <Link to={`/app/elections/${election._id}`}>Details</Link>
                </Button>
                {canApply ? (
                  <Button asChild size="sm" className="rounded-full">
                    <Link to={`/app/elections/${election._id}`}>
                      Apply as candidate
                    </Link>
                  </Button>
                ) : null}
                {election.status === "open" && (
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                  >
                    <Link to={`/app/elections/${election._id}/vote`}>Vote</Link>
                  </Button>
                )}
              </div>
            </DashCard>
          );
        })}
        {elections.isSuccess && (elections.data?.length ?? 0) === 0 && (
          <DashCard>
            <p className="py-6 text-center text-sm text-muted-foreground">
              No elections published yet.
            </p>
          </DashCard>
        )}
      </div>
    </DashPage>
  );
}
