import { Activity, IdCard, Users, Wallet } from "lucide-react";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { UserStats } from "@/types";

const tiles = [
  {
    key: "roster",
    label: "Members",
    hint: "All student accounts",
    icon: Users,
    tint: "bg-[#012360]/6 text-[#012360] dark:bg-white/10 dark:text-blue-100",
  },
  {
    key: "active",
    label: "Active",
    hint: "Membership in good standing",
    icon: Activity,
    tint: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "provisional",
    label: "Provisional",
    hint: "Awaiting confirmed matric",
    icon: IdCard,
    tint: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  {
    key: "dues",
    label: "Paid dues",
    hint: "Clearance across members",
    icon: Wallet,
    tint: "bg-sky-500/10 text-sky-800 dark:text-sky-300",
  },
] as const;

export function StudentRosterStats({ stats }: { stats?: UserStats | null }) {
  const total = stats?.total ?? 0;
  const active = stats?.active ?? 0;
  const provisional = stats?.provisional ?? 0;
  const paidShare = stats?.clearancePercent ?? 0;
  const activeShare = total > 0 ? Math.round((active / total) * 100) : 0;

  const values: Record<(typeof tiles)[number]["key"], string> = {
    roster: total.toLocaleString(),
    active: active.toLocaleString(),
    provisional: provisional.toLocaleString(),
    dues: `${paidShare}%`,
  };

  const hints: Record<(typeof tiles)[number]["key"], string> = {
    roster: "All student accounts",
    active: `${activeShare}% of members`,
    provisional: "Awaiting confirmed matric",
    dues: `${stats?.duesPaid ?? 0} cleared · ${stats?.duesUnpaid ?? 0} unpaid`,
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile, i) => (
        <DashCard key={tile.key} delay={i * 40} className="p-4!">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {tile.label}
              </p>
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                {values[tile.key]}
              </p>
              <p className="text-xs text-muted-foreground">{hints[tile.key]}</p>
            </div>
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                tile.tint,
              )}
            >
              <tile.icon className="size-4" />
            </span>
          </div>
        </DashCard>
      ))}
    </div>
  );
}
