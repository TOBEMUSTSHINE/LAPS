import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { DashCard } from "@/components/dashboard/shell";

export default function MembershipChart({
  paid,
  pending,
  unpaid,
  provisional,
  delay = 0,
  to = "/students",
}: {
  paid: number;
  pending: number;
  unpaid: number;
  provisional: number;
  delay?: number;
  to?: string;
}) {
  const data = [
    { name: "Paid", count: paid, fill: "#012360" },
    { name: "Pending", count: pending, fill: "#3d5a99" },
    { name: "Unpaid", count: unpaid, fill: "#8fa3c7" },
    { name: "Prov.", count: provisional, fill: "#c9a3b0" },
  ];
  // Clearance uses dues statuses only — provisional is matric status and may overlap.
  const duesRoster = paid + pending + unpaid;
  const paidShare = duesRoster ? Math.round((paid / duesRoster) * 100) : 0;

  return (
    <DashCard className="flex h-full flex-col" delay={delay} to={to}>
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Membership health
          </h2>
          <p className="text-xs text-muted-foreground">
            Membership dues snapshot this session
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <TrendingUp className="size-3" />
          {paidShare}% paid
        </span>
      </div>

      <div className="mt-2 flex items-end gap-2">
        <p className="text-3xl font-semibold tabular-nums tracking-tight">
          {paid}
        </p>
        <p className="mb-1 text-sm text-muted-foreground">cleared members</p>
      </div>

      <div className="mt-4 h-44 w-full flex-1 text-muted-foreground">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={34}>
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "currentColor" }}
            />
            <Tooltip
              cursor={{ fill: "rgba(1,35,96,0.05)" }}
              contentStyle={{
                borderRadius: 16,
                border: "none",
                background: "var(--card)",
                color: "var(--foreground)",
                boxShadow: "0 12px 30px rgba(1,35,96,0.12)",
              }}
            />
            <Bar dataKey="count" radius={[14, 14, 14, 14]}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashCard>
  );
}
