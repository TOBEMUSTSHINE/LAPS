import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  Bell,
  Brain,
  Check,
  Database,
  Gauge,
  Lock,
  Radio,
  Server,
  Shield,
  ShieldOff,
  Unlock,
  Users,
  Wallet,
  Vote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getCommandAttention,
  getCommandHealth,
  getCommandPulse,
  listLockedUsers,
  postCommandNote,
  unlockCommandUser,
  updateCommandBanner,
  updateCommandFlags,
  updateCommandLockdown,
} from "@/lib/api";
import { queryError, formatWhen } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  PageHeader,
  SemiRingStat,
  StatusPill,
} from "@/components/dashboard/shell";
import { useSessionGate } from "@/lib/use-session-gate";
import type { CommandLockdown } from "@/types";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Command Center · LAPS" }];
}

type PanelId =
  | "overview"
  | "lockdown"
  | "security"
  | "flags"
  | "health"
  | "comms";

const PANELS: Array<{ id: PanelId; label: string; icon: typeof Gauge }> = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "lockdown", label: "Emergency", icon: ShieldOff },
  { id: "security", label: "Security", icon: Shield },
  { id: "flags", label: "Flags", icon: Radio },
  { id: "comms", label: "Banner", icon: Bell },
  { id: "health", label: "Health", icon: Server },
];

const LOCK_KEYS: Array<{
  key: keyof CommandLockdown;
  label: string;
  detail: string;
}> = [
  {
    key: "registration",
    label: "Registration",
    detail: "Pause new member sign-ups",
  },
  {
    key: "chat",
    label: "Messaging",
    detail: "Block new chats and messages",
  },
  {
    key: "ai",
    label: "AI Study",
    detail: "Pause learner AI Study routes",
  },
  {
    key: "voting",
    label: "Voting",
    detail: "Freeze election ballots",
  },
];

export default function LapsCommand() {
  const { user } = useSessionGate();
  const role = (user as { role?: string } | undefined)?.role;
  const isSuper = role === "superadmin";
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const panel = (params.get("panel") as PanelId) || "overview";
  const setPanel = (id: PanelId) => {
    const next = new URLSearchParams(params);
    if (id === "overview") next.delete("panel");
    else next.set("panel", id);
    setParams(next, { replace: true });
  };

  const pulse = useQuery({
    queryKey: ["command", "pulse"],
    queryFn: getCommandPulse,
    refetchInterval: 45_000,
  });
  const attention = useQuery({
    queryKey: ["command", "attention"],
    queryFn: getCommandAttention,
  });
  const health = useQuery({
    queryKey: ["command", "health"],
    queryFn: getCommandHealth,
    enabled: panel === "health" || panel === "overview",
  });
  const locked = useQuery({
    queryKey: ["command", "locked-users"],
    queryFn: listLockedUsers,
    enabled: panel === "security",
  });

  const [lockDraft, setLockDraft] = useState<CommandLockdown | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [note, setNote] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");
  const [bannerActive, setBannerActive] = useState(false);
  const [bannerSeverity, setBannerSeverity] = useState<
    "info" | "warning" | "danger"
  >("info");

  useEffect(() => {
    if (pulse.data?.lockdown) setLockDraft(pulse.data.lockdown);
    if (pulse.data?.banner) {
      setBannerMsg(pulse.data.banner.message || "");
      setBannerActive(Boolean(pulse.data.banner.active));
      setBannerSeverity(pulse.data.banner.severity || "info");
    }
  }, [pulse.data]);

  const refresh = () => {
    client.invalidateQueries({ queryKey: ["command"] });
  };

  const lockdownMut = useMutation({
    mutationFn: () =>
      updateCommandLockdown(lockDraft!, confirmText.trim() || "LOCKDOWN"),
    onSuccess: () => {
      toast.success("Lockdown updated");
      setConfirmText("");
      refresh();
    },
    onError: (e) => toast.error(queryError(e)),
  });

  const flagsMut = useMutation({
    mutationFn: updateCommandFlags,
    onSuccess: () => {
      toast.success("Flags saved");
      refresh();
    },
    onError: (e) => toast.error(queryError(e)),
  });

  const bannerMut = useMutation({
    mutationFn: () =>
      updateCommandBanner({
        message: bannerMsg,
        active: bannerActive,
        severity: bannerSeverity,
      }),
    onSuccess: () => {
      toast.success("Student banner updated");
      refresh();
    },
    onError: (e) => toast.error(queryError(e)),
  });

  const noteMut = useMutation({
    mutationFn: () => postCommandNote(note),
    onSuccess: () => {
      toast.success("Note pinned");
      setNote("");
      refresh();
    },
    onError: (e) => toast.error(queryError(e)),
  });

  const unlockMut = useMutation({
    mutationFn: (id: string) => unlockCommandUser(id, "Unlocked via Command"),
    onSuccess: (r) => {
      toast.success(r.message);
      client.invalidateQueries({ queryKey: ["command", "locked-users"] });
      refresh();
    },
    onError: (e) => toast.error(queryError(e)),
  });

  const k = pulse.data?.kpis;
  const flags = pulse.data?.flags;

  const depRows = useMemo(() => {
    const deps = health.data?.deps || {};
    return Object.entries(deps).map(([key, ok]) => ({
      key,
      ok,
      label: key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (c) => c.toUpperCase()),
    }));
  }, [health.data]);

  if (role !== "admin" && role !== "superadmin") {
    return (
      <DashPage>
        <PageHeader title="Command Center" subtitle="Restricted." />
        <DashCard>
          <p className="text-sm text-muted-foreground">
            Only association admins can open Command Center.
          </p>
          <Link to="/dashboard" className="mt-3 inline-block text-sm text-primary">
            Back to dashboard
          </Link>
        </DashCard>
      </DashPage>
    );
  }

  return (
    <DashPage>
      <PageHeader
        title="Command Center"
        subtitle="Pulse, lockdown, security, and platform health for LAPS."
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {PANELS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPanel(item.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              panel === item.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-black/5 bg-muted/60 text-foreground hover:bg-muted dark:border-white/10 dark:bg-white/5",
            )}
          >
            <item.icon className="size-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {panel === "overview" ? (
        <div className="grid gap-3 lg:grid-cols-12">
          <DashCard className="lg:col-span-4" delay={40}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Health</h2>
              <StatusPill
                tone={
                  (k?.health ?? 0) >= 70
                    ? "success"
                    : (k?.health ?? 0) >= 45
                      ? "warning"
                      : "danger"
                }
              >
                {k?.health ?? 0}/100
              </StatusPill>
            </div>
            <SemiRingStat value={k?.health ?? 0} label="Health" />
            <p className="mt-3 text-xs text-muted-foreground">
              {pulse.data?.briefing}
            </p>
          </DashCard>

          <DashCard className="lg:col-span-8" delay={80}>
            <h2 className="mb-3 font-semibold">Attention</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {(attention.data?.items ?? []).map((item) => (
                <Link
                  key={item.id}
                  to={item.href}
                  className="rounded-2xl bg-muted/60 px-3 py-3 transition hover:bg-muted dark:bg-white/5"
                >
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{item.title}</p>
                    <StatusPill
                      tone={
                        item.severity === "danger"
                          ? "danger"
                          : item.severity === "warning"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {item.count ?? item.severity}
                    </StatusPill>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {item.detail}
                  </p>
                </Link>
              ))}
            </div>
          </DashCard>

          <DashCard className="lg:col-span-7" delay={120}>
            <h2 className="mb-3 font-semibold">Live KPIs</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Students", value: k?.students, icon: Users },
                { label: "Clearance", value: `${k?.clearancePercent ?? 0}%`, icon: Wallet },
                { label: "AI active", value: k?.aiActive, icon: Brain },
                { label: "Elections", value: k?.openElections, icon: Vote },
                { label: "Sessions", value: k?.activeSessions, icon: Activity },
                { label: "Push subs", value: k?.pushSubs, icon: Bell },
                { label: "Locked", value: k?.lockedAccounts, icon: Lock },
                { label: "AI jobs fail", value: k?.failedJobs, icon: AlertTriangle },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-2xl border border-black/5 bg-muted/40 px-3 py-3 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <row.icon className="size-3.5" />
                    <span className="text-[11px] font-medium">{row.label}</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold tracking-tight">
                    {row.value ?? "—"}
                  </p>
                </div>
              ))}
            </div>
          </DashCard>

          <DashCard className="lg:col-span-5" delay={160}>
            <h2 className="mb-2 font-semibold">Ops notes</h2>
            <div className="space-y-2">
              {(pulse.data?.notes ?? []).map((n, i) => (
                <div
                  key={`${n.updatedAt}-${i}`}
                  className="rounded-2xl bg-muted/50 px-3 py-2 text-sm dark:bg-white/5"
                >
                  {n.body}
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {n.updatedAt ? formatWhen(n.updatedAt) : ""}
                  </p>
                </div>
              ))}
            </div>
            <Textarea
              className="mt-3 min-h-18 rounded-2xl"
              placeholder="Pin a shift note for other admins…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <Button
              className="mt-2 rounded-full"
              disabled={!note.trim() || noteMut.isPending}
              onClick={() => noteMut.mutate()}
            >
              Pin note
            </Button>
          </DashCard>
        </div>
      ) : null}

      {panel === "lockdown" ? (
        <div className="grid gap-3 lg:grid-cols-12">
          <DashCard className="lg:col-span-8" delay={40}>
            <div className="mb-1 flex items-center gap-2">
              <ShieldOff className="size-4 text-destructive" />
              <h2 className="font-semibold">Emergency lockdown</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Superadmin only. Type <span className="font-semibold">LOCKDOWN</span>{" "}
              to apply. Staff can still operate while members are blocked.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {LOCK_KEYS.map((item) => {
                const on = Boolean(lockDraft?.[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={!isSuper}
                    onClick={() =>
                      setLockDraft((prev) =>
                        prev
                          ? { ...prev, [item.key]: !prev[item.key] }
                          : prev,
                      )
                    }
                    className={cn(
                      "rounded-[18px] border px-3.5 py-3 text-left transition",
                      on
                        ? "border-destructive/40 bg-destructive/10"
                        : "border-black/5 bg-muted/40 dark:border-white/10 dark:bg-white/5",
                      !isSuper && "opacity-60",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <StatusPill tone={on ? "danger" : "success"}>
                        {on ? "ON" : "Off"}
                      </StatusPill>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {item.detail}
                    </p>
                  </button>
                );
              })}
            </div>
            {isSuper ? (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder='Type LOCKDOWN to confirm'
                  className="rounded-full"
                />
                <Button
                  variant="destructive"
                  className="rounded-full"
                  disabled={
                    confirmText !== "LOCKDOWN" ||
                    !lockDraft ||
                    lockdownMut.isPending
                  }
                  onClick={() => lockdownMut.mutate()}
                >
                  Apply lockdown
                </Button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-muted-foreground">
                View only — ask a superadmin to change emergency toggles.
              </p>
            )}
          </DashCard>
          <DashCard className="lg:col-span-4" delay={80}>
            <h2 className="font-semibold">Current state</h2>
            <div className="mt-3 space-y-2">
              {LOCK_KEYS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-2xl bg-muted/50 px-3 py-2 text-sm dark:bg-white/5"
                >
                  {item.label}
                  <StatusPill
                    tone={pulse.data?.lockdown?.[item.key] ? "danger" : "success"}
                  >
                    {pulse.data?.lockdown?.[item.key] ? "Locked" : "Open"}
                  </StatusPill>
                </div>
              ))}
            </div>
          </DashCard>
        </div>
      ) : null}

      {panel === "security" ? (
        <DashCard delay={40}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Lockout hospital</h2>
              <p className="text-xs text-muted-foreground">
                Members currently locked after failed sign-ins.
              </p>
            </div>
            <StatusPill tone={(locked.data?.length ?? 0) ? "danger" : "success"}>
              {locked.data?.length ?? 0} locked
            </StatusPill>
          </div>
          <div className="space-y-2">
            {(locked.data ?? []).map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-black/5 bg-muted/40 px-3 py-3 dark:border-white/10 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {row.name || "Member"}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {row.email}
                    {row.lockUntil ? ` · until ${formatWhen(row.lockUntil)}` : ""}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="rounded-full"
                  disabled={unlockMut.isPending}
                  onClick={() => unlockMut.mutate(row.id)}
                >
                  <Unlock className="size-3.5" />
                  Unlock
                </Button>
              </div>
            ))}
            {locked.isSuccess && (locked.data?.length ?? 0) === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No locked accounts right now.
              </p>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/students">Open members</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/activities-log">Activity log</Link>
            </Button>
          </div>
        </DashCard>
      ) : null}

      {panel === "flags" ? (
        <DashCard delay={40}>
          <h2 className="font-semibold">Feature flags</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Soft platform modes. Changes are audited.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {(
              [
                {
                  key: "maintenanceMode" as const,
                  label: "Maintenance",
                  detail: "Show maintenance posture in ops",
                },
                {
                  key: "quietHours" as const,
                  label: "Quiet hours",
                  detail: "Prefer holding non-urgent broadcasts",
                },
                {
                  key: "duesAmnesty" as const,
                  label: "Dues amnesty",
                  detail: "Ops marker for soft collection period",
                },
              ] as const
            ).map((item) => {
              const on = Boolean(flags?.[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  className={cn(
                    "rounded-[18px] border px-3.5 py-3 text-left transition",
                    on
                      ? "border-primary/30 bg-primary/10"
                      : "border-black/5 bg-muted/40 dark:border-white/10 dark:bg-white/5",
                  )}
                  onClick={() =>
                    flagsMut.mutate({
                      duesAmnesty: flags?.duesAmnesty ?? false,
                      maintenanceMode: flags?.maintenanceMode ?? false,
                      quietHours: flags?.quietHours ?? false,
                      [item.key]: !on,
                    })
                  }
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{item.label}</p>
                    {on ? (
                      <Check className="size-4 text-primary" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">
                        Off
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {item.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </DashCard>
      ) : null}

      {panel === "comms" ? (
        <DashCard delay={40}>
          <h2 className="font-semibold">Student app banner</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Global in-app message for members (info / warning / danger).
          </p>
          <Textarea
            className="mt-3 min-h-22.5 rounded-2xl"
            placeholder="e.g. Dues verification closes Friday 5pm."
            value={bannerMsg}
            onChange={(e) => setBannerMsg(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {(["info", "warning", "danger"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setBannerSeverity(sev)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize",
                  bannerSeverity === sev
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-black/5 bg-muted/50 dark:border-white/10",
                )}
              >
                {sev}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setBannerActive((v) => !v)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold",
                bannerActive
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                  : "border-black/5 bg-muted/50 dark:border-white/10",
              )}
            >
              {bannerActive ? "Active" : "Inactive"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              className="rounded-full"
              disabled={bannerMut.isPending}
              onClick={() => bannerMut.mutate()}
            >
              Save banner
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/laps-notifications">Open broadcast studio</Link>
            </Button>
          </div>
        </DashCard>
      ) : null}

      {panel === "health" ? (
        <div className="grid gap-3 lg:grid-cols-12">
          <DashCard className="lg:col-span-5" delay={40}>
            <div className="mb-3 flex items-center gap-2">
              <Database className="size-4 text-primary" />
              <h2 className="font-semibold">Infrastructure</h2>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-2xl bg-muted/50 px-3 py-2.5 dark:bg-white/5">
                <span className="text-sm">MongoDB</span>
                <StatusPill tone={health.data?.mongoOk ? "success" : "danger"}>
                  {health.data?.mongoOk
                    ? `${health.data.mongoPingMs ?? "—"} ms`
                    : "Down"}
                </StatusPill>
              </div>
              {depRows.map((dep) => (
                <div
                  key={dep.key}
                  className="flex items-center justify-between rounded-2xl bg-muted/50 px-3 py-2.5 dark:bg-white/5"
                >
                  <span className="text-sm">{dep.label}</span>
                  <StatusPill tone={dep.ok ? "success" : "warning"}>
                    {dep.ok ? "Configured" : "Missing"}
                  </StatusPill>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-2xl bg-muted/50 px-3 py-2.5 dark:bg-white/5">
                <span className="text-sm">Newsletter</span>
                <StatusPill tone="neutral">
                  {health.data?.newsletterSubscribers ?? 0} subs
                </StatusPill>
              </div>
            </div>
          </DashCard>
          <DashCard className="lg:col-span-7" delay={80}>
            <h2 className="font-semibold">Upload & security posture</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Content guards and profile photo cooldown are enforced server-side.
              Secrets are never shown here — only configured / missing.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                "Magic-byte upload validation",
                "Profile photo 30-day cooldown",
                "Activity audit trail",
                "Role family aliases",
                "Web push (if VAPID set)",
                "Socket realtime notifications",
              ].map((label) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-2xl border border-black/5 bg-muted/40 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                >
                  <Check className="size-3.5 text-primary" />
                  {label}
                </div>
              ))}
            </div>
          </DashCard>
        </div>
      ) : null}
    </DashPage>
  );
}
