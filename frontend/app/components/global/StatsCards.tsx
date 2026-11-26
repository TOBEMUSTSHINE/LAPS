import {
  Activity,
  BadgeCheck,
  IdCard,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/shell";
import type { Role, UserStats } from "@/types";

const formatTrend = (current: number, previous: number) => {
  if (previous === 0) {
    return { value: current > 0 ? "+100%" : "0%", isUp: current > 0 };
  }
  const percentage = ((current - previous) / previous) * 100;
  const isUp = percentage >= 0;
  return {
    value: `${isUp ? "+" : ""}${percentage.toFixed(1)}%`,
    isUp,
  };
};

const StatsCards = ({
  stats,
  role,
}: {
  stats?: UserStats | null;
  role: Role;
}) => {
  const isStudent = role === "student";
  const total = stats?.total ?? 0;
  const active = stats?.active ?? 0;
  const provisional = stats?.provisional ?? 0;
  const newThisMonth = stats?.newLast30Days ?? 0;
  const newTrend = formatTrend(
    stats?.newLast30Days ?? 0,
    stats?.newPrev30Days ?? 0,
  );

  const paidShare = stats?.clearancePercent ?? 0;
  const activeShare = total > 0 ? Math.round((active / total) * 100) : 0;

  if (isStudent) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Members"
          value={total.toLocaleString()}
          hint="All student accounts"
          icon={Users}
          delay={0}
        />
        <KpiCard
          label="Active"
          value={active.toLocaleString()}
          hint={`${activeShare}% of members`}
          icon={Activity}
          delay={40}
        />
        <KpiCard
          label="Provisional"
          value={provisional.toLocaleString()}
          hint="Awaiting confirmed matric"
          icon={IdCard}
          delay={80}
        />
        <KpiCard
          label="Paid dues"
          value={`${paidShare}%`}
          hint={`${stats?.duesPaid ?? 0} cleared · ${stats?.duesUnpaid ?? 0} unpaid`}
          icon={Wallet}
          delay={120}
        />
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Accounts"
        value={total.toLocaleString()}
        hint="All members"
        icon={Users}
        delay={0}
      />
      <KpiCard
        label="Active"
        value={active.toLocaleString()}
        hint={`${activeShare}% of members`}
        icon={Activity}
        delay={40}
      />
      <KpiCard
        label="New this month"
        value={newThisMonth.toLocaleString()}
        hint={`${newTrend.value} vs prior 30 days`}
        icon={UserPlus}
        delay={80}
      />
      <KpiCard
        label="Active rate"
        value={`${activeShare}%`}
        hint={`${active} not banned`}
        icon={BadgeCheck}
        delay={120}
      />
    </div>
  );
};

export default StatsCards;
