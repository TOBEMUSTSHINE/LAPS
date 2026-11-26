import { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Brain,
  CalendarDays,
  Gauge,
  Lock,
  RefreshCw,
  Shield,
  Users,
  Vote,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  getCommandAttention,
  getCommandHealth,
  getCommandPulse,
} from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import { roleLabel } from "@/lib/roles";
import { cn } from "@/lib/utils";
import {
  SoftBentoStyles,
  SoftTile as Tile,
} from "@/components/dashboard/SoftBento";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function deltaLabel(n: number) {
  if (n > 0) return `+${n}`;
  if (n < 0) return `${n}`;
  return "0";
}

export default function SuperadminHome({
  firstName,
  role,
}: {
  firstName: string;
  role?: string | null;
}) {
  const pulse = useQuery({
    queryKey: ["command", "pulse"],
    queryFn: getCommandPulse,
    refetchInterval: 60_000,
  });
  const attention = useQuery({
    queryKey: ["command", "attention"],
    queryFn: getCommandAttention,
    refetchInterval: 60_000,
  });
  const healthQ = useQuery({
    queryKey: ["command", "health"],
    queryFn: getCommandHealth,
    refetchInterval: 120_000,
  });

  const k = pulse.data?.kpis;
  const series = pulse.data?.series;
  const seats = pulse.data?.seats ?? [];
  const mix = pulse.data?.mix;
  const lockdownOn = pulse.data?.lockdown
    ? Object.values(pulse.data.lockdown).some(Boolean)
    : false;

  const signups = series?.signups ?? [];
  const duesSeries = series?.duesVerified ?? [];
  const activity = series?.activity ?? [];
  const signupDelta = series?.signupDelta ?? 0;

  const weekDays = useMemo(() => {
    const labels = ["M", "T", "W", "T", "F", "S", "S"];
    return (signups.length
      ? signups
      : Array.from({ length: 7 }, (_, i) => ({
          date: `d${i}`,
          label: labels[i] ?? "—",
          count: 0,
        }))
    )
      .slice(0, 7)
      .map((d, i) => ({
        ...d,
        short: labels[i] ?? d.label.slice(0, 1),
      }));
  }, [signups]);

  const duesBars = useMemo(
    () =>
      (duesSeries.length ? duesSeries : signups).map((d) => ({
        label: d.label,
        count: d.count,
      })),
    [duesSeries, signups],
  );

  const activityArea = useMemo(
    () =>
      (activity.length ? activity : signups).map((d) => ({
        label: d.label,
        count: d.count,
      })),
    [activity, signups],
  );

  const attentionItems = (attention.data?.items ?? []).filter(
    (i) => i.id !== "all-clear",
  );

  const peakActivity = useMemo(() => {
    if (!activityArea.length) return 0;
    return Math.max(...activityArea.map((d) => d.count));
  }, [activityArea]);

  const filledSeats = mix?.filledSeats ?? seats.filter((s) => s.filled).length;
  const totalSeats = mix?.totalSeats ?? seats.length;
  const vacantSeats = Math.max(0, (totalSeats || 0) - filledSeats);

  const attentionFeed = useMemo(() => {
    const rows = attentionItems.slice(0, 3).map((item) => ({
      id: item.id,
      title: item.title,
      detail: item.detail,
      href: item.href,
      severity: item.severity as "danger" | "warning" | "info",
    }));
    if (!k) return rows;
    const extras: typeof rows = [];
    if (vacantSeats > 0) {
      extras.push({
        id: "seats-vacant",
        title: `${vacantSeats} vacant seat${vacantSeats === 1 ? "" : "s"}`,
        detail: `${filledSeats}/${totalSeats} officer posts filled`,
        href: "/admins",
        severity: "warning",
      });
    }
    if (k.pendingReceipts > 0) {
      extras.push({
        id: "receipts-pending",
        title: `${k.pendingReceipts} receipt${k.pendingReceipts === 1 ? "" : "s"} waiting`,
        detail: "Dues verification queue",
        href: "/dues-verification",
        severity: "warning",
      });
    }
    extras.push({
      id: "clearance",
      title: `${k.clearancePercent}% dues clearance`,
      detail: `${k.duesPaid} paid · ${k.duesUnpaid} unpaid`,
      href: "/dues-verification",
      severity: k.clearancePercent < 50 ? "warning" : "info",
    });
    extras.push({
      id: "sessions",
      title: `${k.activeSessions} live sessions`,
      detail: `${k.pushSubs} push subscribers`,
      href: "/laps-command?panel=security",
      severity: "info",
    });
    for (const row of extras) {
      if (rows.length >= 4) break;
      if (rows.some((r) => r.id === row.id)) continue;
      rows.push(row);
    }
    if (!rows.length) {
      rows.push({
        id: "ok",
        title: "All clear",
        detail: "No urgent markers",
        href: "/laps-command",
        severity: "info",
      });
    }
    return rows;
  }, [attentionItems, k, vacantSeats, filledSeats, totalSeats]);

  const markFeed = useMemo(() => {
    const activityRows = (pulse.data?.recentActivity ?? [])
      .slice(0, 4)
      .map((row) => ({
        id: row.id,
        title: row.action,
        detail: formatWhen(row.createdAt),
      }));
    if (activityRows.length) return activityRows;
    const fromSeries = [...activityArea]
      .reverse()
      .filter((d) => d.count > 0)
      .slice(0, 4)
      .map((d) => ({
        id: `day-${d.label}`,
        title: `${d.count} ops mark${d.count === 1 ? "" : "s"}`,
        detail: d.label,
      }));
    if (fromSeries.length) return fromSeries;
    if (!k) return [];
    return [
      {
        id: "m-health",
        title: `Health score ${k.health}/100`,
        detail: pulse.data?.generatedAt
          ? formatWhen(pulse.data.generatedAt)
          : "Pulse",
      },
      {
        id: "m-signups",
        title: `${k.newLast7d} new members · 7d`,
        detail: `${deltaLabel(signupDelta)} vs prior week`,
      },
      {
        id: "m-ai",
        title: `${k.aiActive} AI packs active`,
        detail: `${k.failedJobs} failed jobs`,
      },
      {
        id: "m-elect",
        title: `${k.openElections} open elections`,
        detail: `${k.upcomingEvents} upcoming events`,
      },
    ];
  }, [pulse.data, activityArea, k, signupDelta]);

  const refetchAll = () => {
    pulse.refetch();
    attention.refetch();
    healthQ.refetch();
  };

  const metrics = k
    ? [
        {
          label: "Receipts",
          value: k.pendingReceipts,
          sub: "awaiting verify",
          href: "/dues-verification",
          icon: Wallet,
        },
        {
          label: "Locked",
          value: k.lockedAccounts,
          sub: "security holds",
          href: "/laps-command?panel=security",
          icon: Lock,
        },
        {
          label: "AI jobs",
          value: k.failedJobs,
          sub: `${k.aiActive} active packs`,
          href: "/laps-ai-study",
          icon: Brain,
        },
        {
          label: "Elections",
          value: k.openElections,
          sub: `${k.upcomingEvents} events`,
          href: "/laps-elections",
          icon: Vote,
        },
      ]
    : [];

  return (
    <div className="soft-bento mx-auto w-full max-w-350 pb-16">
      <SoftBentoStyles />
      <style>{`
        .soft-bento .recharts-wrapper,
        .soft-bento .recharts-surface {
          overflow: visible;
        }
      `}</style>

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {greeting()}, {firstName}
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-(--laps-ink) dark:text-foreground sm:text-2xl">
            Association pulse
          </h1>
          <p className="text-xs text-muted-foreground">
            {roleLabel(role)} ·{" "}
            {pulse.data?.generatedAt
              ? formatWhen(pulse.data.generatedAt)
              : "syncing…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refetchAll}
            className="flex size-9 items-center justify-center rounded-full border border-black/5 bg-white text-(--laps-navy) dark:border-white/10 dark:bg-card dark:text-foreground"
            title="Refresh"
          >
            <RefreshCw className="size-3.5" />
          </button>
          <Link
            to="/laps-command"
            className="inline-flex items-center gap-2 rounded-full bg-(--laps-ink) px-3.5 py-2 text-xs font-semibold text-white"
          >
            Command
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {lockdownOn ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[22px] border border-[#be123c]/25 bg-[#fff5f7] px-3 py-2.5 dark:bg-[#be123c]/10">
          <div className="flex items-center gap-2 text-[#be123c]">
            <AlertTriangle className="size-4" />
            <p className="text-sm font-semibold">Emergency lockdown active</p>
          </div>
          <Link
            to="/laps-command?panel=lockdown"
            className="text-xs font-semibold text-[#be123c] underline-offset-2 hover:underline"
          >
            Review toggles
          </Link>
        </div>
      ) : null}

      {!k ? (
        <div className="flex min-h-70 items-center justify-center rounded-[22px] border border-black/4 bg-white text-sm text-muted-foreground dark:border-white/10 dark:bg-card">
          Loading association widgets…
        </div>
      ) : (
        /* Soft bento — real gaps for breath, full rows so no empty rails */
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
            {/* Health hero */}
            <Tile
              to="/laps-command?panel=health"
              delay={40}
              className="col-span-2 bg-[linear-gradient(145deg,#0e1a33_0%,#012360_55%,#0d357d_100%)] p-3.5 text-white lg:col-span-4 lg:row-span-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
                    Primary signal
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold tracking-tight">
                    Association health
                  </h2>
                  <p className="mt-0.5 text-[11px] text-white/65">
                    {k.newLast7d} new · {deltaLabel(signupDelta)} vs prior
                  </p>
                </div>
                <span className="rounded-full bg-(--laps-gold) px-2 py-0.5 text-[10px] font-bold text-(--laps-ink)">
                  {deltaLabel(signupDelta)} 7d
                </span>
              </div>
              <p className="mt-3 text-4xl font-semibold tabular-nums tracking-tight">
                {k.health}
                <span className="text-base text-white/45">/100</span>
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/70">
                {pulse.data?.briefing || "Pulse briefing unavailable."}
              </p>
              <div className="mt-2 h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activityArea}
                    margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="saAct" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E8A317" stopOpacity={0.55} />
                        <stop offset="100%" stopColor="#E8A317" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#E8A317"
                      strokeWidth={2}
                      fill="url(#saAct)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Tile>

            {/* Week signups */}
            <Tile delay={80} className="col-span-2 overflow-hidden p-0 lg:col-span-4">
              <div className="bg-(--laps-gold) px-3 py-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-(--laps-ink)">
                    Signups this week
                  </p>
                  <CalendarDays className="size-3.5 text-(--laps-ink)/70" />
                </div>
                <div className="mt-1 flex justify-between text-[10px] font-semibold text-(--laps-ink)/70">
                  {weekDays.map((d) => (
                    <span key={`h-${d.date}`}>{d.short}</span>
                  ))}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="flex justify-between">
                  {weekDays.map((d) => (
                    <div
                      key={d.date}
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className={cn(
                          "flex size-7 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                          d.count > 0
                            ? "bg-(--laps-ink) text-white"
                            : "bg-(--laps-mist) text-(--laps-ink) dark:bg-white/10 dark:text-foreground",
                        )}
                      >
                        {d.count}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {d.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {[
                    { label: "Students", value: k.students, to: "/students" },
                    {
                      label: "Provisional",
                      value: k.provisional,
                      to: "/students",
                    },
                    {
                      label: "Sessions",
                      value: k.activeSessions,
                      to: "/laps-command?panel=security",
                    },
                  ].map((chip) => (
                    <Link
                      key={chip.label}
                      to={chip.to}
                      className="rounded-full bg-(--laps-mist) px-2 py-0.5 text-[10px] font-semibold text-(--laps-ink) dark:bg-white/10 dark:text-foreground"
                    >
                      {chip.value} {chip.label}
                    </Link>
                  ))}
                </div>
              </div>
            </Tile>

            {/* Members */}
            <Tile
              to="/students"
              delay={120}
              className="col-span-2 p-3 lg:col-span-4 lg:row-span-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Members
                  </p>
                  <p className="mt-0.5 text-3xl font-semibold tabular-nums tracking-tight text-(--laps-ink) dark:text-foreground">
                    {k.students}
                  </p>
                </div>
                <span className="rounded-full bg-(--laps-gold) px-2 py-0.5 text-[10px] font-bold text-(--laps-ink)">
                  {k.newLast7d} new
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1">
                {[
                  {
                    label: "Target",
                    value: `${k.clearancePercent}%`,
                    hint: "clearance",
                  },
                  {
                    label: "Diff",
                    value: deltaLabel(k.duesPending + k.duesUnpaid),
                    hint: "open dues",
                  },
                  {
                    label: "Goals",
                    value: `${filledSeats}/${totalSeats}`,
                    hint: "seats",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-lg bg-(--laps-mist)/80 px-1.5 py-1 dark:bg-white/5"
                  >
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {row.label}
                    </p>
                    <p className="text-xs font-semibold tabular-nums">{row.value}</p>
                    <p className="text-[9px] text-muted-foreground">{row.hint}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 h-22">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={signups}
                    margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 9, fill: "#64748b" }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(1,35,96,0.06)" }}
                      contentStyle={{
                        borderRadius: 10,
                        border: "none",
                        fontSize: 11,
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[6, 6, 6, 6]}
                      isAnimationActive={false}
                    >
                      {signups.map((d, i) => (
                        <Cell
                          key={d.date}
                          fill={
                            i === signups.length - 1 ? "#0e1a33" : "#012360"
                          }
                          fillOpacity={
                            i === signups.length - 1 ? 1 : 0.35 + i * 0.08
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 grid grid-cols-3 gap-1 border-t border-black/6 pt-1.5 dark:border-white/10">
                {[
                  { label: "Success", value: `${k.clearancePercent}%` },
                  { label: "Growth", value: deltaLabel(signupDelta) },
                  {
                    label: "Positive",
                    value: `${Math.min(100, Math.round((k.duesPaid / Math.max(1, k.students)) * 100))}%`,
                  },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <p className="text-xs font-semibold tabular-nums">{m.value}</p>
                    <p className="text-[9px] text-muted-foreground">{m.label}</p>
                  </div>
                ))}
              </div>
            </Tile>

            {/* Dues */}
            <Tile
              to="/dues-verification"
              delay={160}
              className="col-span-2 p-0 lg:col-span-4"
            >
              <div className="p-3 pb-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold tracking-tight">
                      Dues indicators
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Verified · 7 days
                    </p>
                  </div>
                  <Wallet className="size-3.5 text-(--laps-navy) dark:text-foreground" />
                </div>
                <div className="mt-1.5 h-13">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={duesBars}
                      margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
                    >
                      <Bar
                        dataKey="count"
                        radius={[5, 5, 5, 5]}
                        isAnimationActive={false}
                      >
                        {duesBars.map((d, i) => (
                          <Cell
                            key={d.label}
                            fill={
                              i === duesBars.length - 1 ? "#0e1a33" : "#8fa3c7"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="mx-2 mb-2 rounded-xl bg-[linear-gradient(135deg,#012360,#0d357d)] px-3 py-2 text-white">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
                      Clearance
                    </p>
                    <p className="text-xl font-semibold tabular-nums">
                      {k.clearancePercent}%
                    </p>
                  </div>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                    {k.duesPaid} paid
                  </span>
                </div>
              </div>
            </Tile>

            {/* Steady ops */}
            <Tile
              to="/laps-command"
              delay={200}
              className="col-span-2 bg-[linear-gradient(160deg,#c9d7ec_0%,#e7edf5_50%,#ffffff_100%)] p-3 dark:bg-none dark:bg-card lg:col-span-8"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold tracking-tight text-(--laps-ink) dark:text-foreground">
                    {peakActivity > 0 ? "Steady ops" : "Quiet window"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-(--laps-ink)/70 dark:text-muted-foreground">
                    Peak day hit{" "}
                    <span className="font-semibold text-(--laps-navy) dark:text-foreground">
                      {peakActivity}
                    </span>{" "}
                    activity marks
                  </p>
                </div>
                <span className="rounded-full bg-(--laps-gold) px-2 py-0.5 text-[10px] font-bold text-(--laps-ink)">
                  Pulse
                </span>
              </div>
              <div className="mt-1.5 h-13">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activityArea}
                    margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="saWow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#012360" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#012360" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#012360"
                      strokeWidth={2}
                      fill="url(#saWow)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-[10px] text-muted-foreground">
                  Mongo{" "}
                  {healthQ.data?.mongoOk
                    ? `ok · ${healthQ.data.mongoPingMs ?? "—"}ms`
                    : healthQ.isLoading
                      ? "checking…"
                      : "down"}
                </p>
                <Gauge className="size-3.5 text-(--laps-navy) dark:text-foreground" />
              </div>
            </Tile>

            {/* Needs attention */}
            <Tile delay={240} className="col-span-2 p-3 lg:col-span-4">
              <div className="mb-1.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold tracking-tight">
                    Needs attention
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {attentionItems.length
                      ? `${attentionItems.length} live`
                      : "Watchlist"}
                  </p>
                </div>
                <Link
                  to="/laps-command"
                  className="text-[10px] font-semibold text-(--laps-navy) dark:text-foreground"
                >
                  Open
                </Link>
              </div>
              <div className="space-y-1">
                {attentionFeed.map((item) => (
                  <Link
                    key={item.id}
                    to={item.href}
                    className="flex items-center gap-1.5 rounded-lg bg-(--laps-mist) px-2 py-1.5 dark:bg-white/5"
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full",
                        item.severity === "danger"
                          ? "bg-[#be123c]/15 text-[#be123c]"
                          : item.severity === "warning"
                            ? "bg-(--laps-gold)/30 text-(--laps-ink)"
                            : "bg-white text-(--laps-navy) dark:bg-white/10 dark:text-foreground",
                      )}
                    >
                      {item.severity === "info" ? (
                        <Shield className="size-2.5" />
                      ) : (
                        <AlertTriangle className="size-2.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold">
                        {item.title}
                      </p>
                      <p className="truncate text-[9px] text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </Tile>

            {/* KPI cards — soft gaps, no hairlines */}
            {metrics.map((card, i) => (
              <Tile
                key={card.label}
                to={card.href}
                delay={280 + i * 40}
                className="col-span-1 px-3 py-2.5 sm:col-span-1 lg:col-span-3"
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {card.label}
                  </p>
                  <card.icon className="size-3.5 shrink-0 text-(--laps-navy) dark:text-foreground" />
                </div>
                <p className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight text-(--laps-ink) dark:text-foreground">
                  {card.value}
                </p>
                <p className="text-[10px] text-muted-foreground">{card.sub}</p>
              </Tile>
            ))}

            {/* Officer seats */}
            <Tile delay={440} className="col-span-2 p-3 lg:col-span-8">
              <div className="mb-1.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold tracking-tight">
                    Officer seats
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {filledSeats}/{totalSeats || "—"} filled
                  </p>
                </div>
                <Link
                  to="/admins"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-(--laps-navy) dark:text-foreground"
                >
                  Manage <ArrowUpRight className="size-3" />
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
                {seats.map((seat) => (
                  <div
                    key={seat.key}
                    className="rounded-lg bg-(--laps-mist)/90 px-1.5 py-1.5 dark:bg-white/5"
                  >
                    <div className="flex size-5 items-center justify-center rounded-full bg-white text-[8px] font-semibold text-(--laps-navy) dark:bg-white/10 dark:text-foreground">
                      {seat.label
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((p) => p[0]?.toUpperCase() ?? "")
                        .join("")}
                    </div>
                    <p className="mt-1 truncate text-[10px] font-semibold">
                      {seat.label}
                    </p>
                    <p className="text-[9px] text-muted-foreground">
                      {seat.filled ? `${seat.count} on` : "Vacant"}
                    </p>
                  </div>
                ))}
                {!seats.length ? (
                  <p className="col-span-full text-xs text-muted-foreground">
                    Loading seats…
                  </p>
                ) : null}
              </div>
            </Tile>

            {/* Latest marks */}
            <Tile delay={480} className="col-span-2 p-3 lg:col-span-4">
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Activity className="size-3.5 text-(--laps-navy) dark:text-foreground" />
                  <p className="text-sm font-semibold tracking-tight">
                    Latest marks
                  </p>
                </div>
                <Link
                  to="/activities-log"
                  className="text-[10px] font-semibold text-(--laps-navy) dark:text-foreground"
                >
                  Log
                </Link>
              </div>
              <div className="space-y-1">
                {markFeed.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-lg bg-(--laps-mist)/70 px-2 py-1 dark:bg-white/5"
                  >
                    <p className="truncate text-[11px] font-semibold">
                      {row.title}
                    </p>
                    <p className="text-[9px] text-muted-foreground">
                      {row.detail}
                    </p>
                  </div>
                ))}
              </div>
            </Tile>

            {/* Quick links */}
            {[
              { to: "/students", icon: Users, label: "Members" },
              { to: "/dues-verification", icon: Wallet, label: "Dues" },
              { to: "/laps-ai-study", icon: Brain, label: "AI Study" },
              { to: "/laps-elections", icon: Vote, label: "Elections" },
              {
                to: "/laps-command?panel=security",
                icon: Lock,
                label: "Security",
              },
              { to: "/laps-command", icon: Shield, label: "Command" },
            ].map((item, i) => (
              <Tile
                key={item.to}
                to={item.to}
                delay={520 + i * 35}
                className="col-span-1 flex flex-col items-center justify-center gap-1 px-2 py-3 lg:col-span-2"
              >
                <item.icon className="size-3.5 text-(--laps-navy) dark:text-foreground" />
                <span className="truncate text-[10px] font-semibold text-(--laps-ink) dark:text-foreground">
                  {item.label}
                </span>
              </Tile>
            ))}
        </div>
      )}
    </div>
  );
}
