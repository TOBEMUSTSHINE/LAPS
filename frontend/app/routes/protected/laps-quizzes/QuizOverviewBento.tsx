import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Bar, BarChart, ResponsiveContainer } from "recharts";
import {
  ArrowUpRight,
  BookOpenCheck,
  Clapperboard,
  Plus,
  Search,
  Trophy,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  QuizCompetition,
  QuizOverviewParticipant,
  QuizOverviewStats,
} from "@/types";
import { formatWhen } from "@/components/laps/format";

const NAVY = "var(--quiz-brand, #012360)";

function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, target]);
  return value;
}

function SoftCard({
  children,
  className = "",
  delay = 0,
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  style?: CSSProperties;
}) {
  return (
    <article
      className={`quiz-soft-card ${className}`}
      style={{ animationDelay: `${delay}ms`, ...style }}
    >
      {children}
    </article>
  );
}

function DotGrid({ filled, total = 28 }: { filled: number; total?: number }) {
  const on = Math.min(total, Math.max(0, filled));
  return (
    <div className="quiz-dot-grid" aria-hidden>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} data-on={index < on} />
      ))}
    </div>
  );
}

function GrowthRing({
  percent,
  label,
  delay,
}: {
  percent: number;
  label: string;
  delay: number;
}) {
  const value = useCountUp(Math.round(percent), 1200);
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;

  return (
    <SoftCard className="quiz-span-3 quiz-ring-card" delay={delay}>
      <div className="quiz-ring-wrap">
        <svg viewBox="0 0 108 108" className="quiz-ring-svg">
          <circle cx="54" cy="54" r={r} className="quiz-ring-track" />
          <circle
            cx="54"
            cy="54"
            r={r}
            className="quiz-ring-progress"
            style={{
              strokeDasharray: `${c}`,
              strokeDashoffset: offset,
            }}
          />
        </svg>
        <div className="quiz-ring-center">
          <strong>{value}%</strong>
          <span>{label}</span>
        </div>
      </div>
    </SoftCard>
  );
}

function MetricTile({
  label,
  value,
  icon: Icon,
  delay,
  children,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  delay: number;
  children: React.ReactNode;
}) {
  const shown = useCountUp(value);
  return (
    <SoftCard className="quiz-span-4 quiz-metric-tile" delay={delay}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-semibold text-slate-500">{label}</p>
        <span className="quiz-metric-icon">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
      </div>
      <p className="quiz-kpi-value mt-3">{shown}</p>
      <div className="mt-auto pt-3">{children}</div>
    </SoftCard>
  );
}

function QuestionBankTile({
  value,
  delay,
  onOpen,
}: {
  value: number;
  delay: number;
  onOpen: () => void;
}) {
  const shown = useCountUp(value);
  const options = [
    { key: "A", width: value > 0 ? 92 : 58, tone: "navy" as const },
    { key: "B", width: value > 0 ? 64 : 44, tone: "soft" as const },
    { key: "C", width: value > 0 ? 78 : 36, tone: "mute" as const },
    { key: "D", width: value > 0 ? 42 : 28, tone: "gold" as const },
  ];

  return (
    <SoftCard className="quiz-span-4 quiz-metric-tile quiz-bank-tile" delay={delay}>
      <button type="button" className="quiz-bank-tile-hit" onClick={onOpen}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-[13px] font-semibold text-slate-500">
            Question bank
          </p>
          <span className="quiz-metric-icon">
            <BookOpenCheck className="size-4" strokeWidth={1.75} />
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="quiz-kpi-value">{shown}</p>
            <p className="quiz-bank-tile-sub">
              {value === 0 ? "Ready for first stem" : "Items ready to assign"}
            </p>
          </div>
          <div className="quiz-bank-deck" aria-hidden>
            <span />
            <span />
            <span />
          </div>
        </div>

        <ul className="quiz-bank-mini-options">
          {options.map((option, index) => (
            <li key={option.key} style={{ animationDelay: `${index * 80}ms` }}>
              <span className="quiz-bank-mini-key">{option.key}</span>
              <span className="quiz-bank-mini-track">
                <i
                  className={`quiz-bank-mini-fill quiz-bank-mini-fill--${option.tone}`}
                  style={{ width: `${option.width}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </button>
    </SoftCard>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function ParticipationPulse({
  participants,
  attempts,
  live,
  competitions,
  people,
  onOpenParticipants,
}: {
  participants: number;
  attempts: number;
  live: number;
  competitions: number;
  people: QuizOverviewParticipant[];
  onOpenParticipants: () => void;
}) {
  const joined = useCountUp(participants, 1100);
  const [selected, setSelected] = useState<QuizOverviewParticipant | null>(
    null,
  );
  const lanes = [
    { label: "Participants", value: participants, tone: "navy" as const },
    { label: "Attempts", value: attempts, tone: "soft" as const },
    { label: "Live rooms", value: live, tone: "gold" as const },
    { label: "Competitions", value: competitions, tone: "mute" as const },
  ];
  const peak = Math.max(1, ...lanes.map((lane) => lane.value));
  const visiblePeople = people.slice(0, 8);
  const overflow = Math.max(0, participants - visiblePeople.length);

  return (
    <div className="quiz-pulse-panel">
      <div className="quiz-pulse-hero">
        <div>
          <strong className="quiz-pulse-hero-value">{joined}</strong>
          <span className="quiz-pulse-hero-label">joined this cycle</span>
        </div>
        <svg
          className="quiz-pulse-wave"
          viewBox="0 0 180 48"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            className="quiz-pulse-wave-track"
            d="M0 24 H28 L36 24 L42 10 L48 38 L54 18 L60 30 L66 24 H180"
          />
          <path
            className="quiz-pulse-wave-line"
            d="M0 24 H28 L36 24 L42 10 L48 38 L54 18 L60 30 L66 24 H180"
          />
        </svg>
      </div>

      <div className="quiz-pulse-people">
        <div className="quiz-pulse-people-head">
          <p>Participants</p>
          <button type="button" onClick={onOpenParticipants}>
            View all
          </button>
        </div>
        {visiblePeople.length > 0 ? (
          <div className="quiz-pulse-avatars" role="list">
            {visiblePeople.map((person) => (
              <button
                key={person._id}
                type="button"
                className="quiz-pulse-avatar-btn"
                role="listitem"
                title={person.displayName}
                aria-label={`Open ${person.displayName}`}
                onClick={() => setSelected(person)}
              >
                <Avatar size="sm" className="quiz-pulse-avatar">
                  {person.image ? (
                    <AvatarImage src={person.image} alt={person.displayName} />
                  ) : null}
                  <AvatarFallback>{initials(person.displayName)}</AvatarFallback>
                </Avatar>
              </button>
            ))}
            {overflow > 0 && (
              <button
                type="button"
                className="quiz-pulse-avatar-more"
                onClick={onOpenParticipants}
                aria-label={`View ${overflow} more participants`}
              >
                +{overflow}
              </button>
            )}
          </div>
        ) : (
          <p className="quiz-pulse-people-empty">
            No registrants yet — open a competition to start gathering faces.
          </p>
        )}
      </div>

      <ul className="quiz-pulse-lanes">
        {lanes.map((lane, index) => {
          const width = Math.max(6, Math.round((lane.value / peak) * 100));
          return (
            <li key={lane.label} style={{ animationDelay: `${index * 70}ms` }}>
              <div className="quiz-pulse-lane-meta">
                <span>{lane.label}</span>
                <strong>{lane.value}</strong>
              </div>
              <div className="quiz-pulse-lane-track">
                <span
                  className={`quiz-pulse-lane-fill quiz-pulse-lane-fill--${lane.tone}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.displayName}</DialogTitle>
                <DialogDescription>
                  Registered for {selected.competitionTitle}
                </DialogDescription>
              </DialogHeader>
              <div className="quiz-pulse-popup">
                <Avatar size="lg" className="quiz-pulse-popup-avatar">
                  {selected.image ? (
                    <AvatarImage
                      src={selected.image}
                      alt={selected.displayName}
                    />
                  ) : null}
                  <AvatarFallback>
                    {initials(selected.displayName)}
                  </AvatarFallback>
                </Avatar>
                <dl className="quiz-pulse-popup-meta">
                  <div>
                    <dt>Status</dt>
                    <dd>{selected.status}</dd>
                  </div>
                  <div>
                    <dt>Level</dt>
                    <dd>{selected.academicLevel || "—"}</dd>
                  </div>
                  <div>
                    <dt>Department</dt>
                    <dd>{selected.department || "—"}</dd>
                  </div>
                  <div>
                    <dt>Live score</dt>
                    <dd>{selected.liveScore}</dd>
                  </div>
                  <div>
                    <dt>Joined</dt>
                    <dd>{formatWhen(selected.registeredAt)}</dd>
                  </div>
                  {selected.email ? (
                    <div>
                      <dt>Email</dt>
                      <dd>{selected.email}</dd>
                    </div>
                  ) : null}
                </dl>
                <button
                  type="button"
                  className="quiz-cta w-full justify-center"
                  onClick={() => {
                    setSelected(null);
                    onOpenParticipants();
                  }}
                >
                  Open participants
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function QuizOverviewBento({
  overview,
  competitions,
  onOpenTab,
}: {
  overview?: QuizOverviewStats;
  competitions: QuizCompetition[];
  onOpenTab: (tab: string) => void;
}) {
  const [query, setQuery] = useState("");
  const competitionsCount = overview?.competitions ?? 0;
  const activeCount = overview?.active ?? 0;
  const questionsCount = overview?.questions ?? 0;
  const participantsCount = overview?.participants ?? 0;
  const attemptsCount = overview?.attemptsInProgress ?? 0;
  const liveCount = overview?.liveSessions ?? 0;

  const engagement =
    participantsCount > 0
      ? Math.min(
          99,
          Math.round(
            ((attemptsCount + activeCount + liveCount) /
              Math.max(1, participantsCount)) *
              100,
          ),
        )
      : activeCount > 0
        ? 36
        : 12;

  const recent = useMemo(() => {
    const rows = overview?.recent?.length
      ? overview.recent
      : competitions.slice(0, 6);
    if (!query.trim()) return rows;
    const q = query.trim().toLowerCase();
    return rows.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q) ||
        row.mode.toLowerCase().includes(q),
    );
  }, [competitions, overview?.recent, query]);

  const barData = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        d: index,
        v: Math.max(
          1,
          Math.round(
            (participantsCount || 4) * (0.3 + ((index * 3) % 5) * 0.12),
          ),
        ),
      })),
    [participantsCount],
  );

  const liveCompetition =
    competitions.find((row) =>
      row.stages.some((stage) => stage.type === "live" && stage.status === "live"),
    ) ||
    competitions.find((row) => row.status === "active") ||
    competitions[0];

  return (
    <div className="quiz-bento quiz-soft-bento">
      <SoftCard className="quiz-span-9 quiz-hero-soft" delay={40}>
        <p className="quiz-hero-eyebrow">Quiz command center</p>
        <h2 className="quiz-hero-title">
          Ready to run the next
          <span> academic challenge?</span>
        </h2>
        <p className="quiz-hero-sub">
          Qualifiers, live finals, question bank and results — kept separate from
          AI Study, tuned for LAPS.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            className="quiz-cta"
            onClick={() => onOpenTab("competitions")}
          >
            <Plus className="size-3.5" />
            New competition
          </button>
        </div>
      </SoftCard>

      <GrowthRing percent={engagement} label="Engagement" delay={90} />

      <MetricTile
        label="Competitions"
        value={competitionsCount}
        icon={Trophy}
        delay={130}
      >
        <div className="h-12">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <Bar
                dataKey="v"
                fill={NAVY}
                radius={[6, 6, 6, 6]}
                isAnimationActive
                animationDuration={1200}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </MetricTile>

      <QuestionBankTile
        value={questionsCount}
        delay={170}
        onOpen={() => onOpenTab("questions")}
      />

      <MetricTile
        label="Participants"
        value={participantsCount}
        icon={Users}
        delay={210}
      >
        <DotGrid filled={Math.min(28, Math.max(4, participantsCount || 6))} />
      </MetricTile>

      <SoftCard className="quiz-span-5 quiz-profit-card" delay={250}>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Participation pulse
            </p>
            <p className="text-xs text-slate-500">
              Activity stack for the current cycle
            </p>
          </div>
          <span className="quiz-pill quiz-pill-gold">
            {liveCount > 0 ? `${liveCount} live` : "Idle"}
          </span>
        </div>
        <ParticipationPulse
          participants={participantsCount}
          attempts={attemptsCount}
          live={liveCount}
          competitions={competitionsCount}
          people={overview?.recentParticipants ?? []}
          onOpenParticipants={() => onOpenTab("participants")}
        />
      </SoftCard>

      <SoftCard className="quiz-span-7 quiz-activity-card" delay={290}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900">Activity manager</p>
          <button
            type="button"
            className="text-xs font-semibold text-(--quiz-ink,#012360)"
            onClick={() => onOpenTab("competitions")}
          >
            Manage all <ArrowUpRight className="ml-0.5 inline size-3.5" />
          </button>
        </div>

        <label className="quiz-search">
          <Search className="size-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search competitions…"
          />
        </label>

        <div className="quiz-filter-row">
          <button type="button" className="quiz-filter" data-on="true">
            All
          </button>
          <button
            type="button"
            className="quiz-filter"
            onClick={() => onOpenTab("live")}
          >
            Live
          </button>
          <button
            type="button"
            className="quiz-filter"
            onClick={() => onOpenTab("results")}
          >
            Results
          </button>
        </div>

        <div className="quiz-activity-grid">
          <div className="quiz-activity-mini">
            <p className="text-xs font-semibold text-slate-500">Open now</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {activeCount}
            </p>
            <div className="mt-3 h-16">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData.slice(0, 5)}>
                  <Bar
                    dataKey="v"
                    fill={NAVY}
                    radius={[8, 8, 8, 8]}
                    isAnimationActive
                    animationDuration={1100}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <button
            type="button"
            className="quiz-activity-cta"
            onClick={() => onOpenTab("live")}
          >
            <span className="quiz-activity-cta-icon">
              <Clapperboard className="size-5" />
            </span>
            <span className="text-left">
              <strong className="block text-sm">
                {liveCompetition?.title || "Prepare live stage"}
              </strong>
              <span className="text-xs text-slate-500">
                {liveCompetition
                  ? `${liveCompetition.status} · open control`
                  : "Launch moderator console"}
              </span>
            </span>
          </button>
        </div>

        <div className="mt-2 divide-y divide-slate-100">
          {recent.slice(0, 4).map((row, index) => (
            <div
              key={row._id}
              className="quiz-list-row px-0!"
              style={{ animationDelay: `${340 + index * 60}ms` }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="quiz-avatar">
                  {row.title.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{row.title}</p>
                  <p className="text-xs text-slate-500">
                    {row.status} · {row.mode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="quiz-chip shrink-0 py-1.5! text-xs!"
                onClick={() => onOpenTab("competitions")}
              >
                Open
              </button>
            </div>
          ))}
          {recent.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No competitions match this search.
            </p>
          )}
        </div>
      </SoftCard>
    </div>
  );
}
