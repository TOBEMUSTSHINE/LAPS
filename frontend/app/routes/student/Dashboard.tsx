import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  Clock3,
  MessageSquare,
  MessageSquareWarning,
  Newspaper,
  Trophy,
  Vote,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getMyDues, listArticles, listCompetitions, listEvents } from "@/lib/api";
import { formatEventWhen } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  SemiRingStat,
  StatusPill,
} from "@/components/dashboard/shell";
import BirthdayPostcard from "@/components/student/BirthdayPostcard";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Student home · LAPS" }];
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        academicLevel?: string;
        matricNumber?: string;
        duesStatus?: string;
        aiAccessActive?: boolean;
        pendingMatricNumber?: string;
        birthday?: string | null;
        image?: string | null;
      })
    | undefined;

  const dues = useQuery({ queryKey: ["my-dues"], queryFn: getMyDues });
  const events = useQuery({
    queryKey: ["events", "upcoming"],
    queryFn: () => listEvents(true),
  });
  const news = useQuery({
    queryKey: ["articles"],
    queryFn: () => listArticles(),
  });
  const competitions = useQuery({
    queryKey: ["quiz-competitions", "dashboard"],
    queryFn: () => listCompetitions(),
  });
  const latest = dues.data?.[0];
  const upcoming = events.data ?? [];
  const articles = news.data ?? [];
  const openCompetition = (competitions.data ?? []).find((row) =>
    ["registration", "active"].includes(row.status),
  );

  const firstName = user?.name?.split(" ")[0] || "Member";
  const duesStatus = user?.duesStatus || "unpaid";
  const hasReceipt =
    Boolean(latest) || duesStatus === "pending" || duesStatus === "paid";
  const duesCleared = duesStatus === "paid";
  const aiOpen = Boolean(user?.aiAccessActive);

  const schedule = (() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const fills = [
      "var(--chart-1, #012360)",
      "var(--chart-2, #1e3f7a)",
      "var(--chart-3, #3d5a99)",
      "var(--chart-4, #0d357d)",
      "var(--chart-5, #7f93b8)",
      "var(--primary, #012360)",
      "var(--accent, #c9a3b0)",
    ];
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      const key = day.toDateString();
      const count = upcoming.filter((event) => {
        const when = new Date(event.startAt);
        return !Number.isNaN(when.getTime()) && when.toDateString() === key;
      }).length;
      return {
        name: day.toLocaleDateString(undefined, { weekday: "short" }),
        value: count,
        detail: count === 1 ? "1 event" : `${count} events`,
        fill: fills[index] ?? "var(--primary, #012360)",
      };
    });
  })();
  const weekEventCount = schedule.reduce((sum, day) => sum + day.value, 0);

  const clearanceSteps = [
    {
      label: "Profile ready",
      done: Boolean(user?.name),
      hint: "Signed in",
      to: "/app/profile",
    },
    {
      label: "Receipt uploaded",
      done: hasReceipt,
      hint: hasReceipt ? "Submitted" : "Upload on Dues",
      to: "/app/dues",
    },
    {
      label: "Dues verified",
      done: duesCleared,
      hint: duesCleared
        ? "Paid"
        : duesStatus === "pending"
          ? "Pending review"
          : "Awaiting receipt",
      to: "/app/dues",
    },
    {
      label: "AI unlocked",
      done: aiOpen,
      hint: aiOpen ? "Access active" : "Opens after verification",
      to: "/app/ai-study",
    },
  ];
  const clearanceDone = clearanceSteps.filter((step) => step.done).length;
  const duesScore = Math.round((clearanceDone / clearanceSteps.length) * 100);

  const modules = [
    {
      to: "/app/learning",
      label: "Learning",
      hint: "Notes & resources",
      icon: BookOpen,
    },
    {
      to: "/app/ai-study",
      label: "AI study",
      hint: user?.aiAccessActive
        ? "Access active"
        : "Unlocks after dues verification",
      icon: Brain,
    },
    {
      to: "/app/quizzes",
      label: "Competitions",
      hint: "Qualifiers & live quizzes",
      icon: Trophy,
    },
    {
      to: "/app/elections",
      label: "Elections",
      hint: "Ballots & candidates",
      icon: Vote,
    },
    {
      to: "/app/messages",
      label: "Chat",
      hint: "Class conversations",
      icon: MessageSquare,
    },
    {
      to: "/app/complaints",
      label: "Complaints",
      hint: "Anonymous & private",
      icon: MessageSquareWarning,
    },
  ];

  const duesTone =
    duesStatus === "paid"
      ? "success"
      : duesStatus === "pending"
        ? "warning"
        : "danger";

  const reminderTo = duesStatus === "paid" ? "/app/learning" : "/app/dues";

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`${user?.academicLevel || "Level not set"} · ${
          user?.matricNumber ||
          user?.pendingMatricNumber ||
          "Provisional member"
        }`}
        action={
          <Link
            to="/app/dues"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Wallet className="size-3.5 sm:size-4" />
            <span className="max-sm:hidden">Manage dues</span>
            <span className="sm:hidden">Dues</span>
          </Link>
        }
      />

      {user?.id ? (
        <BirthdayPostcard
          userId={user.id}
          name={user.name || firstName}
          image={user.image}
          birthday={user.birthday}
        />
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={Wallet}
          label="Dues status"
          value={duesStatus}
          hint={latest ? `Receipt · ${latest.status}` : "No receipt yet"}
          delay={40}
          to="/app/dues"
        />
        <KpiCard
          icon={Brain}
          label="AI study"
          value={user?.aiAccessActive ? "Active" : "Inactive"}
          hint={
            user?.aiAccessActive
              ? `Packs for ${user?.academicLevel || "your level"}`
              : "Verify dues to unlock"
          }
          tone={user?.aiAccessActive ? "up" : "neutral"}
          delay={80}
          to="/app/ai-study"
        />
        <KpiCard
          icon={CalendarDays}
          label="Events"
          value={upcoming.length}
          hint="Coming up"
          delay={120}
          to="/app/events"
        />
        <KpiCard
          icon={Newspaper}
          label="News"
          value={articles.length}
          hint="Published stories"
          delay={160}
          to="/news"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-5" delay={100} to="/app/events">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">This week’s schedule</h2>
              <p className="text-xs text-muted-foreground">
                Events starting in the next 7 days
              </p>
            </div>
            <StatusPill tone={weekEventCount ? "success" : "neutral"}>
              {weekEventCount} scheduled
            </StatusPill>
          </div>
          <div className="h-52 text-muted-foreground">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schedule} barSize={28}>
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "currentColor" }}
                />
                <Tooltip
                  cursor={{ fill: "color-mix(in oklab, var(--primary) 8%, transparent)" }}
                  contentStyle={{
                    borderRadius: 14,
                    border: "none",
                    background: "var(--card)",
                    color: "var(--foreground)",
                  }}
                  formatter={(_value, _name, item) => [
                    (item?.payload as { detail?: string } | undefined)
                      ?.detail ?? String(_value),
                    "Events",
                  ]}
                />
                <Bar dataKey="value" radius={[10, 10, 10, 10]}>
                  {schedule.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {weekEventCount === 0 ? (
            <p className="mt-1 text-center text-xs text-muted-foreground">
              Quiet week — no published events in the next 7 days.
            </p>
          ) : null}
        </DashCard>

        <DashCard
          className="flex flex-col lg:col-span-3"
          delay={140}
          to={reminderTo}
        >
          <h2 className="text-base font-semibold">Reminders</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {duesCleared
              ? "Dues are clear for this session. Keep learning."
              : duesStatus === "pending"
                ? "Receipt is with the executives — you’ll unlock once verified."
                : "Pay once, upload your receipt, and unlock association tools."}
          </p>
          <div className="mt-auto space-y-3 pt-6">
            <div
              role="link"
              tabIndex={0}
              onClick={(event) => {
                event.stopPropagation();
                navigate("/app/events");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  navigate("/app/events");
                }
              }}
              className="cursor-pointer rounded-2xl bg-muted/70 px-3 py-3 text-sm transition hover:bg-muted dark:bg-white/5"
            >
              <p className="font-medium">
                {upcoming[0]?.title || "No upcoming event"}
              </p>
              <p className="text-xs text-muted-foreground">
                {upcoming[0]
                  ? formatEventWhen(upcoming[0].startAt)
                  : "Check back soon"}
              </p>
            </div>
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
              {duesStatus === "paid" ? "Open learning" : "Upload receipt"}
              <ArrowRight className="size-4" />
            </span>
          </div>
        </DashCard>

        <DashCard className="lg:col-span-4" delay={180} to="/app/events">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Coming up</h2>
            <span className="text-xs font-semibold text-primary">View all</span>
          </div>
          <div className="space-y-2.5">
            {upcoming.slice(0, 5).map((event) => (
              <div
                key={event._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{event.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {event.venue || "Venue TBA"}
                  </p>
                </div>
                <StatusPill tone="neutral">
                  {formatEventWhen(event.startAt)}
                </StatusPill>
              </div>
            ))}
            {upcoming.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No upcoming events.
              </p>
            ) : null}
          </div>
        </DashCard>
      </div>

      {openCompetition && (
        <DashCard delay={190} to={`/app/quizzes/${openCompetition._id}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Trophy className="size-5" />
              </span>
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <StatusPill tone="success">
                    {openCompetition.status === "registration"
                      ? "Registration open"
                      : "Online qualifier"}
                  </StatusPill>
                  <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Academic competitions
                  </span>
                </div>
                <h2 className="text-base font-semibold">{openCompetition.title}</h2>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground line-clamp-2">
                  {openCompetition.description ||
                    "Test your knowledge against students across academic levels."}
                </p>
                {openCompetition.stages[0] && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Questions{" "}
                    <strong className="text-foreground">
                      {openCompetition.stages[0].questionCount ??
                        openCompetition.stages[0].questionIds?.length ??
                        0}
                    </strong>
                    {" · "}
                    Duration{" "}
                    <strong className="text-foreground">
                      {openCompetition.stages[0].durationMinutes} minutes
                    </strong>
                  </p>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              View competition <ArrowRight className="size-4" />
            </span>
          </div>
        </DashCard>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-5" delay={200} to="/app/learning">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Quick modules</h2>
              <p className="text-xs text-muted-foreground">
                Jump into association tools
              </p>
            </div>
            <StatusPill tone={duesTone}>{duesStatus}</StatusPill>
          </div>
          <div className="space-y-3">
            {modules.map((mod) => (
              <button
                key={mod.to}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  navigate(mod.to);
                }}
                className="flex w-full items-center gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 text-left transition hover:bg-muted dark:bg-white/5 dark:hover:bg-white/10"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <mod.icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{mod.label}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {mod.hint}
                  </p>
                </div>
                <ArrowRight className="size-3.5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </DashCard>

        <DashCard className="lg:col-span-3" delay={240} to="/app/dues">
          <h2 className="mb-1 text-base font-semibold">Membership clearance</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            One-time dues · session access
          </p>
          <SemiRingStat
            value={duesScore}
            label={duesCleared ? "Cleared" : "In progress"}
          />
          <ol className="mt-4 space-y-2">
            {clearanceSteps.map((step) => (
              <li key={step.label}>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(step.to);
                  }}
                  className="flex w-full items-start gap-2.5 rounded-xl px-1 py-1 text-left transition hover:bg-muted/60 dark:hover:bg-white/5"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                      step.done
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {step.done ? (
                      <Check className="size-3" strokeWidth={3} />
                    ) : (
                      <span className="size-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <p
                      className={cn(
                        "text-xs font-medium leading-tight",
                        step.done
                          ? "text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {step.hint}
                    </p>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </DashCard>

        <DashCard
          className="flex flex-col lg:col-span-4"
          delay={280}
          to="/news"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">News pulse</h2>
            <Clock3 className="size-4 text-muted-foreground" />
          </div>
          <div className="space-y-2.5">
            {articles.slice(0, 4).map((article) => (
              <button
                key={article._id}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  navigate(`/news/${article.slug}`);
                }}
                className="block w-full rounded-2xl bg-muted/60 px-3 py-2.5 text-left transition hover:bg-muted dark:bg-white/5"
              >
                <p className="truncate text-sm font-medium">{article.title}</p>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {article.excerpt}
                </p>
              </button>
            ))}
            {articles.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No stories yet.
              </p>
            ) : null}
          </div>
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
            More news <ArrowRight className="size-3.5" />
          </span>
        </DashCard>
      </div>
    </DashPage>
  );
}
