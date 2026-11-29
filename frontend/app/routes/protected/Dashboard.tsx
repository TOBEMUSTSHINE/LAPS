import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Receipt,
  Users,
  Vote,
  Wallet,
} from "lucide-react";
import {
  getActivityLogs,
  getDuesQueue,
  getUserStats,
  listElections,
  listEvents,
} from "@/lib/api";
import type { Role } from "@/types";
import { useSessionGate } from "@/lib/use-session-gate";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  SemiRingStat,
  StatusPill,
} from "@/components/dashboard/shell";
import MembershipChart from "@/components/dashboard/MembershipChart";
import ContentOfficerHome from "@/components/dashboard/role-homes/ContentOfficerHome";
import AcademicOfficerHome from "@/components/dashboard/role-homes/AcademicOfficerHome";
import ElectionOfficerHome from "@/components/dashboard/role-homes/ElectionOfficerHome";
import FinanceOfficerHome from "@/components/dashboard/role-homes/FinanceOfficerHome";
import SuperadminHome from "@/components/dashboard/role-homes/SuperadminHome";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatWhen } from "@/components/laps/format";
import {
  activityDetailsMatter,
  plainActivityDetails,
} from "@/lib/activity-copy";
import { roleFamilyKey } from "@/lib/roles";

export function meta() {
  return [{ title: "Dashboard · LAPS" }];
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function initials(name?: string) {
  return (name || "L")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useSessionGate();
  const firstName = user?.name?.split(" ")[0] || "Executive";
  const role = (user as { role?: Role } | undefined)?.role;
  const family = roleFamilyKey(role);
  const isExecutive = family === "admin" || family === "chat" || family === "unknown";

  const stats = useQuery({
    queryKey: ["users", "stats", "student"],
    queryFn: () => getUserStats("student"),
    enabled: isExecutive,
  });
  const dues = useQuery({
    queryKey: ["dues", "pending", "overview"],
    queryFn: () => getDuesQueue("pending"),
    enabled: isExecutive,
  });
  const elections = useQuery({
    queryKey: ["elections", "overview"],
    queryFn: listElections,
    enabled: isExecutive,
  });
  const events = useQuery({
    queryKey: ["events", "upcoming", "overview"],
    queryFn: () => listEvents(true),
    enabled: isExecutive,
  });
  const activity = useQuery({
    queryKey: ["activities-log", "overview"],
    queryFn: () => getActivityLogs({ page: 1, limit: 6 }),
    enabled: isExecutive,
  });

  if (role === "superadmin") {
    return <SuperadminHome firstName={firstName} role={role} />;
  }
  if (family === "content") {
    return <ContentOfficerHome firstName={firstName} role={role} />;
  }
  if (family === "academic") {
    return <AcademicOfficerHome firstName={firstName} role={role} />;
  }
  if (family === "election") {
    return <ElectionOfficerHome firstName={firstName} role={role} />;
  }
  if (family === "dues") {
    return <FinanceOfficerHome firstName={firstName} role={role} />;
  }

  const studentCount = stats.data?.total ?? 0;
  const provisional = stats.data?.provisional ?? 0;
  const paid = stats.data?.duesPaid ?? 0;
  const unpaid = stats.data?.duesUnpaid ?? 0;
  const pendingDues = stats.data?.duesPending ?? 0;
  const duesClearance = stats.data?.clearancePercent ?? 0;
  const pendingReceipts = dues.data?.length ?? 0;
  const openElections = (elections.data || []).filter(
    (election) => election.status === "open" || election.status === "draft",
  );
  const upcomingEvents = events.data || [];

  const programme = [
    ...openElections.slice(0, 3).map((election) => ({
      id: election._id,
      title: election.title,
      when: formatWhen(election.startAt),
      tone: "warning" as const,
      kind: "Election",
      to: "/laps-elections",
    })),
    ...upcomingEvents.slice(0, 4).map((event) => ({
      id: event._id,
      title: event.title,
      when: formatWhen(event.startAt),
      tone: "neutral" as const,
      kind: event.venue || "Event",
      to: "/laps-events",
    })),
  ].slice(0, 5);

  const teamRows = (activity.data?.res || []).slice(0, 5);
  const remindersTo = pendingReceipts ? "/dues-verification" : "/laps-events";

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle="Membership, dues verification, and association programmes."
        action={
          <Link
            to="/dues-verification"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Wallet className="size-3.5 sm:size-4" />
            <span className="max-sm:hidden">Verify dues</span>
            <span className="sm:hidden">Verify</span>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={Users}
          label="Total students"
          value={studentCount}
          hint={`${provisional} provisional`}
          delay={40}
          to="/students"
        />
        <KpiCard
          icon={CheckCircle2}
          label="Paid dues"
          value={paid}
          hint={`${duesClearance}% clearance`}
          tone="up"
          delay={80}
          to="/students"
        />
        <KpiCard
          icon={Receipt}
          label="Pending receipts"
          value={pendingReceipts}
          hint="Awaiting review"
          tone={pendingReceipts ? "down" : "up"}
          delay={120}
          to="/dues-verification"
        />
        <KpiCard
          icon={Vote}
          label="Open elections"
          value={openElections.length}
          hint={`${upcomingEvents.length} upcoming events`}
          delay={160}
          to="/laps-elections"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MembershipChart
            paid={paid}
            pending={pendingDues}
            unpaid={unpaid}
            provisional={provisional}
            delay={100}
            to="/students"
          />
        </div>

        <DashCard
          className="flex flex-col lg:col-span-3"
          delay={140}
          to={remindersTo}
        >
          <h2 className="text-base font-semibold">Reminders</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {pendingReceipts
              ? `${pendingReceipts} receipts need verification.`
              : "Queue is clear — keep programmes moving."}
          </p>
          <div className="mt-auto space-y-3 pt-6">
            <div className="rounded-2xl bg-muted/70 px-3 py-3 text-sm dark:bg-white/5">
              <p className="font-medium">
                {openElections[0]?.title || "No open election"}
              </p>
              <p className="text-xs text-muted-foreground">
                {openElections[0]
                  ? formatWhen(openElections[0].startAt)
                  : "Schedule the next ballot"}
              </p>
            </div>
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
              {pendingReceipts ? "Review receipts" : "Manage events"}
              <ArrowRight className="size-4" />
            </span>
          </div>
        </DashCard>

        <DashCard className="lg:col-span-4" delay={180} to="/laps-events">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Programme list</h2>
            <span className="text-xs font-semibold text-primary">View all</span>
          </div>
          <div className="space-y-2.5">
            {programme.map((item) => (
              <div
                key={item.id}
                role="link"
                tabIndex={0}
                onClick={(event) => {
                  event.stopPropagation();
                  navigate(item.to);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    navigate(item.to);
                  }
                }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 transition hover:bg-muted dark:bg-white/5 dark:hover:bg-white/10"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.kind}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <StatusPill tone={item.tone}>{item.when}</StatusPill>
                </div>
              </div>
            ))}
            {programme.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No programmes scheduled.
              </p>
            ) : null}
          </div>
        </DashCard>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-5" delay={200} to="/activities-log">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Recent activity</h2>
              <p className="text-xs text-muted-foreground">
                Team actions across the portal
              </p>
            </div>
            <span className="text-xs font-semibold text-primary">Full log</span>
          </div>
          <div className="space-y-3">
            {teamRows.map((log) => {
              const details = plainActivityDetails(log.action, log.details);
              const line = activityDetailsMatter(log.action, details)
                ? details
                : log.action;
              return (
                <div key={log._id} className="flex items-center gap-3">
                  <Avatar className="size-10 rounded-full">
                    <AvatarImage
                      src={log.user?.image || undefined}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-primary/10 text-xs text-primary">
                      {initials(log.user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {log.user?.name || "Member"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {line}
                    </p>
                  </div>
                  <StatusPill tone="neutral">
                    {formatWhen(log.createdAt)}
                  </StatusPill>
                </div>
              );
            })}
            {teamRows.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No recent activity.
              </p>
            ) : null}
          </div>
        </DashCard>

        <DashCard
          className="lg:col-span-3"
          delay={240}
          to="/dues-verification"
        >
          <h2 className="mb-1 text-base font-semibold">Clearance progress</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Paid share of membership
          </p>
          <SemiRingStat value={duesClearance} label="Dues completed" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              { value: paid, label: "Paid" },
              { value: unpaid, label: "Unpaid" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center rounded-2xl bg-muted/70 px-2.5 py-2.5 text-center dark:bg-white/5"
              >
                <p className="text-base font-semibold tabular-nums sm:text-lg">
                  {stat.value}
                </p>
                <p className="text-[11px] text-muted-foreground sm:text-xs">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </DashCard>

        <DashCard
          className="flex flex-col lg:col-span-4"
          delay={280}
          to="/dues-verification"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Ops tracker</h2>
            <Clock3 className="size-4 text-muted-foreground" />
          </div>
          <p className="text-4xl font-semibold tabular-nums tracking-tight">
            {String(pendingReceipts).padStart(2, "0")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Receipts in the verification queue
          </p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {[
              { value: pendingDues, label: "pending" },
              { value: paid, label: "paid" },
              { value: provisional, label: "provisional" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="inline-flex items-baseline gap-1 rounded-full bg-muted/70 px-2.5 py-1 dark:bg-white/5"
              >
                <span className="text-sm font-semibold tabular-nums tracking-tight">
                  {stat.value}
                </span>
                <span className="text-[10px] font-medium text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigate("/students");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/5 bg-background px-3 py-2.5 text-sm font-medium dark:border-white/10"
            >
              <Users className="size-3.5" />
              Students
            </button>
            <span className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground">
              <Wallet className="size-3.5" />
              Verify
            </span>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Signed in as {role || "executive"} ·{" "}
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3" />
              {upcomingEvents.length} events ahead
            </span>
          </p>
        </DashCard>
      </div>
    </DashPage>
  );
}
