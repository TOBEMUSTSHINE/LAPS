import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Radio } from "lucide-react";
import { getElectionResults } from "@/lib/api";
import { useSteppedNumber } from "@/hooks/useSteppedNumber";
import { cn } from "@/lib/utils";

function SteppedVotes({
  value,
  live,
}: {
  value: number;
  live: boolean;
}) {
  const shown = useSteppedNumber(value, { live, step: 3, intervalMs: 280 });
  return <>{shown}</>;
}

export default function LiveResultsPanel({
  electionId,
  live,
}: {
  electionId: string;
  live: boolean;
}) {
  const results = useQuery({
    queryKey: ["election-results", electionId, "public"],
    queryFn: () => getElectionResults(electionId),
    // Slightly slower poll + short staleTime: fewer simultaneous refetches at scale
    refetchInterval: live ? 6_000 : false,
    refetchIntervalInBackground: false,
    staleTime: live ? 2_500 : 30_000,
  });

  const rows = results.data?.results ?? [];
  const totalVotes =
    results.data?.totalVotes ??
    rows.reduce((sum, row) => sum + (row.votes ?? 0), 0);
  const shownTotal = useSteppedNumber(totalVotes, {
    live,
    step: 3,
    intervalMs: 280,
  });

  const byPosition = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const row of rows) {
      const key = row.position || "General";
      const list = map.get(key) ?? [];
      list.push(row);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [rows]);

  if (results.isLoading) {
    return (
      <p className="text-xs text-muted-foreground">Loading tallies…</p>
    );
  }

  if (results.isError) {
    return (
      <p className="text-xs text-muted-foreground">
        Results unavailable right now.
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No candidates on the ballot yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {live ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <Radio className="size-3 animate-pulse" />
              Live results
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#012360]/10 px-2.5 py-1 text-[11px] font-semibold text-[#012360] dark:bg-white/10 dark:text-white">
              Final tallies
            </span>
          )}
          <span className="text-[11px] text-muted-foreground">
            {shownTotal} {shownTotal === 1 ? "vote" : "votes"} counted
            {live ? " · live updates" : ""}
          </span>
        </div>
      </div>

      {byPosition.map(([position, candidates]) => {
        const officeTotal = candidates.reduce(
          (sum, row) => sum + (row.votes ?? 0),
          0,
        );
        const max = Math.max(...candidates.map((c) => c.votes ?? 0), 1);
        return (
          <div key={position} className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {position}
            </p>
            {candidates.map((candidate) => {
              const votes = candidate.votes ?? 0;
              const pct =
                officeTotal > 0 ? Math.round((votes / officeTotal) * 100) : 0;
              const width =
                votes === 0 ? 0 : Math.max(6, Math.round((votes / max) * 100));
              return (
                <div key={candidate._id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <p className="min-w-0 truncate font-medium">
                      {candidate.name}
                    </p>
                    <p className="shrink-0 tabular-nums text-muted-foreground">
                      <SteppedVotes value={votes} live={live} />
                      <span className="ml-1.5 text-[11px]">{pct}%</span>
                    </p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EEF1F5] dark:bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width] duration-700 ease-out",
                        live ? "bg-[#E8A317]" : "bg-[#012360]",
                      )}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
