import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Vote } from "lucide-react";
import { listElections } from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { roleLabel } from "@/lib/roles";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function ElectionOfficerHome({
  firstName,
  role,
}: {
  firstName: string;
  role?: string | null;
}) {
  const elections = useQuery({
    queryKey: ["elections", "officer-home"],
    queryFn: listElections,
  });

  const rows = elections.data ?? [];
  const open = rows.filter((e) => e.status === "open");
  const drafts = rows.filter((e) => e.status === "draft");
  const closed = rows.filter((e) => e.status === "closed");
  const live = open[0];

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`${roleLabel(role)} · Ballots, candidates, and results.`}
        action={
          <Link
            to="/laps-elections"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Vote className="size-3.5 sm:size-4" />
            Elections studio
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={Vote}
          label="Open elections"
          value={open.length}
          hint="Live ballots"
          delay={40}
          to="/laps-elections"
        />
        <KpiCard
          icon={Vote}
          label="Drafts"
          value={drafts.length}
          hint="Not opened yet"
          delay={80}
          to="/laps-elections"
        />
        <KpiCard
          icon={Vote}
          label="Closed"
          value={closed.length}
          hint="Ready for results"
          delay={120}
          to="/laps-elections"
        />
        <KpiCard
          icon={Vote}
          label="Total"
          value={rows.length}
          hint="All elections"
          delay={160}
          to="/laps-elections"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-7" delay={100} to="/laps-elections">
          <h2 className="text-base font-semibold">Live election</h2>
          {live ? (
            <div className="mt-4 space-y-3">
              <p className="text-xl font-semibold tracking-tight">{live.title}</p>
              <p className="text-sm text-muted-foreground">
                Opened {formatWhen(live.startAt)}
                {live.endAt ? ` · ends ${formatWhen(live.endAt)}` : ""}
              </p>
              <StatusPill tone="up">open</StatusPill>
              <Link
                to="/laps-elections"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
              >
                Manage live ballot
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No open election — draft the next ballot when ready.
            </p>
          )}
        </DashCard>

        <DashCard className="lg:col-span-5" delay={140} to="/laps-elections">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Election board</h2>
            <span className="text-xs font-semibold text-primary">Studio</span>
          </div>
          <div className="space-y-2.5">
            {rows.slice(0, 6).map((election) => (
              <div
                key={election._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{election.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatWhen(election.startAt)}
                  </p>
                </div>
                <StatusPill
                  tone={
                    election.status === "open"
                      ? "up"
                      : election.status === "draft"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {election.status}
                </StatusPill>
              </div>
            ))}
            {rows.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No elections yet.
              </p>
            ) : null}
          </div>
          <Link
            to="/app"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
          >
            Student app
          </Link>
        </DashCard>
      </div>
    </DashPage>
  );
}
