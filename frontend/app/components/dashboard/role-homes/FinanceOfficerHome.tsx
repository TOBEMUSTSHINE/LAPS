import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Globe, Receipt, Users, Wallet } from "lucide-react";
import { getDuesQrScans, getDuesQueue, getUserStats } from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  SemiRingStat,
  StatusPill,
} from "@/components/dashboard/shell";
import { roleLabel } from "@/lib/roles";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function FinanceOfficerHome({
  firstName,
  role,
}: {
  firstName: string;
  role?: string | null;
}) {
  const dues = useQuery({
    queryKey: ["dues", "pending", "officer-home"],
    queryFn: () => getDuesQueue("pending"),
  });
  const stats = useQuery({
    queryKey: ["users", "stats", "student", "officer-home"],
    queryFn: () => getUserStats("student"),
  });
  const scans = useQuery({
    queryKey: ["dues-qr-scans", "officer-home"],
    queryFn: () => getDuesQrScans(8),
  });

  const pendingReceipts = dues.data?.length ?? 0;
  const paid = stats.data?.duesPaid ?? 0;
  const unpaid = stats.data?.duesUnpaid ?? 0;
  const clearance = stats.data?.clearancePercent ?? 0;
  const scanTotals = scans.data?.totals;
  const recentScans = scans.data?.scans ?? [];

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`${roleLabel(role)} · Receipts, clearance, and QR pay scans.`}
        action={
          <Link
            to="/dues-verification"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Wallet className="size-3.5 sm:size-4" />
            Verify dues
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={Receipt}
          label="Pending receipts"
          value={pendingReceipts}
          hint="Awaiting review"
          tone={pendingReceipts ? "down" : "up"}
          delay={40}
          to="/dues-verification"
        />
        <KpiCard
          icon={Wallet}
          label="Paid members"
          value={paid}
          hint={`${clearance}% clearance`}
          tone="up"
          delay={80}
          to="/students"
        />
        <KpiCard
          icon={Users}
          label="Unpaid"
          value={unpaid}
          hint="Still outstanding"
          delay={120}
          to="/students"
        />
        <KpiCard
          icon={Globe}
          label="QR scans"
          value={scanTotals?.scans ?? 0}
          hint={`${scanTotals?.uniqueIps ?? 0} unique IPs`}
          delay={160}
          to="/dues-verification"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard
          className="lg:col-span-5"
          delay={100}
          to="/dues-verification"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Verification queue</h2>
            <span className="text-xs font-semibold text-primary">Open</span>
          </div>
          <div className="space-y-2.5">
            {(dues.data ?? []).slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {item.student?.name || "Member"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatWhen(item.createdAt)}
                  </p>
                </div>
                <StatusPill tone="warning">pending</StatusPill>
              </div>
            ))}
            {pendingReceipts === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Queue is clear — no receipts waiting.
              </p>
            ) : null}
          </div>
          <Link
            to="/dues-verification"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            Review receipts
            <ArrowRight className="size-4" />
          </Link>
        </DashCard>

        <DashCard className="lg:col-span-3" delay={140} to="/dues-verification">
          <h2 className="mb-1 text-base font-semibold">Clearance</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Paid share of membership
          </p>
          <SemiRingStat value={clearance} label="Dues completed" />
        </DashCard>

        <DashCard className="lg:col-span-4" delay={180} to="/dues-verification">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent QR scans</h2>
            <Globe className="size-4 text-muted-foreground" />
          </div>
          <div className="space-y-2.5">
            {recentScans.map((scan) => (
              <div
                key={scan._id}
                className="rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <p className="font-mono text-sm font-semibold">{scan.ip}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {scan.person?.name || "Anonymous"} ·{" "}
                  {formatWhen(scan.createdAt)}
                </p>
              </div>
            ))}
            {recentScans.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No QR scans yet.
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
