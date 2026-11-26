import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BookOpenCheck,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Radio,
  Search,
  Trophy,
  Users,
} from "lucide-react";
import {
  exportCompetitionResults,
  listCompetitionParticipants,
  listCompetitions,
  quizOverview,
  reviewQuizAppeal,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { authClient } from "@/lib/auth-client";
import QuestionBankPanel from "./laps-quizzes/QuestionBankPanel";
import CompetitionsPanel from "./laps-quizzes/CompetitionsPanel";
import LiveControlPanel from "./laps-quizzes/LiveControlPanel";
import QuizOverviewBento from "./laps-quizzes/QuizOverviewBento";
import QuizRailArena from "./laps-quizzes/QuizRailArena";
import QuizStyles from "./laps-quizzes/QuizStyles";
import type { QuizCompetition } from "@/types";

export function meta() {
  return [{ title: "Quiz & Competitions · LAPS" }];
}

type Tab =
  | "overview"
  | "competitions"
  | "questions"
  | "participants"
  | "live"
  | "results";

const tabs: Array<{
  id: Tab;
  label: string;
  short: string;
  icon: typeof Trophy;
  badgeKey?: "competitions" | "questions" | "participants" | "liveSessions";
}> = [
  { id: "overview", label: "Overview", short: "Home", icon: LayoutGrid },
  {
    id: "competitions",
    label: "Competitions",
    short: "Compete",
    icon: Trophy,
    badgeKey: "competitions",
  },
  {
    id: "questions",
    label: "Question bank",
    short: "Bank",
    icon: BookOpenCheck,
    badgeKey: "questions",
  },
  {
    id: "participants",
    label: "Participants",
    short: "People",
    icon: Users,
    badgeKey: "participants",
  },
  {
    id: "live",
    label: "Live control",
    short: "Live",
    icon: Radio,
    badgeKey: "liveSessions",
  },
  { id: "results", label: "Results", short: "Results", icon: Search },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const RAIL_COLLAPSE_KEY = "laps-quiz-rail-collapsed";

const TAB_IDS = new Set<Tab>([
  "overview",
  "competitions",
  "questions",
  "participants",
  "live",
  "results",
]);

export default function LapsQuizzes() {
  const client = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const initialCompetition = searchParams.get("competition") || "";
  const [tab, setTab] = useState<Tab>(
    initialTab && TAB_IDS.has(initialTab as Tab)
      ? (initialTab as Tab)
      : "overview",
  );
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [liveTarget, setLiveTarget] = useState<{
    competitionId: string;
    stageId: string;
  } | null>(null);
  const [participantCompetition, setParticipantCompetition] = useState(
    initialCompetition,
  );
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "Admin";

  useEffect(() => {
    const nextTab = searchParams.get("tab");
    const nextCompetition = searchParams.get("competition") || "";
    if (nextTab && TAB_IDS.has(nextTab as Tab)) {
      setTab(nextTab as Tab);
    }
    if (nextCompetition) {
      setParticipantCompetition(nextCompetition);
    }
    if (nextTab || nextCompetition) {
      const cleaned = new URLSearchParams(searchParams);
      cleaned.delete("tab");
      cleaned.delete("competition");
      setSearchParams(cleaned, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const reviewAppeal = useMutation({
    mutationFn: (input: {
      participantId: string;
      decision: "accepted" | "rejected";
    }) =>
      reviewQuizAppeal(participantCompetition, input.participantId, {
        decision: input.decision,
      }),
    onSuccess: (_data, variables) => {
      toast.success(
        variables.decision === "accepted"
          ? "Appeal accepted — student reinstated"
          : "Appeal rejected",
      );
      void client.invalidateQueries({
        queryKey: ["quiz-participants", participantCompetition],
      });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  useEffect(() => {
    try {
      setRailCollapsed(localStorage.getItem(RAIL_COLLAPSE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleRail = () => {
    setRailCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(RAIL_COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const overview = useQuery({
    queryKey: ["quiz-overview"],
    queryFn: quizOverview,
  });
  const competitions = useQuery({
    queryKey: ["quiz-competitions"],
    queryFn: () => listCompetitions(),
  });
  const participants = useQuery({
    queryKey: ["quiz-participants", participantCompetition],
    queryFn: () => listCompetitionParticipants(participantCompetition),
    enabled: Boolean(participantCompetition),
  });

  const badges = useMemo(
    () => ({
      competitions: overview.data?.competitions ?? 0,
      questions: overview.data?.questions ?? 0,
      participants: overview.data?.participants ?? 0,
      liveSessions: overview.data?.liveSessions ?? 0,
    }),
    [overview.data],
  );

  const openLive = (competition: QuizCompetition, stageId: string) => {
    setLiveTarget({ competitionId: competition._id, stageId });
    setTab("live");
  };

  const titleByTab: Record<Tab, { title: string; subtitle: string }> = {
    overview: {
      title: `${greeting()}, ${firstName}`,
      subtitle:
        "Quiz & competition command center — qualifiers, live finals, bank and results.",
    },
    competitions: {
      title: "Competitions",
      subtitle: "Create stages, attach questions, open registration and go live.",
    },
    questions: {
      title: "Question bank",
      subtitle: "Reusable MCQs shared across online and live stages.",
    },
    participants: {
      title: "Participants",
      subtitle: "Eligibility, registrations and live scores per competition.",
    },
    live: {
      title: "Live control",
      subtitle: "Moderator console for question broadcast, timers and reveal.",
    },
    results: {
      title: "Results & exports",
      subtitle: "Download verified attempts and participation records.",
    },
  };

  return (
    <div className="quiz-workspace mx-auto w-full max-w-375">
      <QuizStyles />
      <div
        className="quiz-shell"
        data-rail={railCollapsed ? "collapsed" : "expanded"}
      >
        <aside className="quiz-rail" aria-label="Quiz workspace">
          <div className="quiz-rail-brand">
            <span className="quiz-rail-mark">
              <Trophy className="size-4" />
            </span>
            <div className="quiz-rail-brand-copy">
              <p className="text-sm font-bold tracking-tight">LAPS Quiz</p>
              <p className="text-[11px] text-slate-500">Competition system</p>
            </div>
            <button
              type="button"
              className="quiz-rail-toggle"
              onClick={toggleRail}
              aria-label={railCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={railCollapsed ? "Expand" : "Collapse"}
            >
              {railCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          </div>
          <nav>
            {tabs.map((item) => {
              const badge = item.badgeKey != null ? badges[item.badgeKey] : undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="quiz-rail-link"
                  data-active={tab === item.id}
                  onClick={() => setTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                >
                  <span className="quiz-rail-link-main">
                    <item.icon className="size-4 opacity-90" />
                    <span className="quiz-rail-link-label">{item.label}</span>
                  </span>
                  {badge != null && badge > 0 ? (
                    <span className="quiz-rail-badge">{badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
          <QuizRailArena
            liveSessions={overview.data?.liveSessions ?? 0}
            attemptsInProgress={overview.data?.attemptsInProgress ?? 0}
            participants={overview.data?.participants ?? 0}
            onLive={() => setTab("live")}
            collapsed={railCollapsed}
          />
        </aside>

        <section className="quiz-main">
          <div className="quiz-mobile-tabs">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                className="quiz-chip shrink-0"
                style={
                  tab === item.id
                    ? {
                        background: "var(--quiz-ink, #012360)",
                        color: "white",
                        borderColor: "transparent",
                      }
                    : undefined
                }
                onClick={() => setTab(item.id)}
              >
                <item.icon className="size-3.5" />
                {item.short}
              </button>
            ))}
          </div>

          <header className="quiz-header">
            <div>
              <h1>{titleByTab[tab].title}</h1>
              <p>{titleByTab[tab].subtitle}</p>
            </div>
            {tab !== "overview" && (
              <div className="quiz-header-actions">
                <button
                  type="button"
                  className="quiz-cta"
                  onClick={() => setTab("competitions")}
                >
                  <Plus className="size-3.5" />
                  New competition
                </button>
              </div>
            )}
          </header>

          {overview.isError && tab === "overview" && (
            <p className="mb-3 text-sm text-destructive">
              {queryError(overview.error)}
            </p>
          )}

          {tab === "overview" && (
            <QuizOverviewBento
              overview={overview.data}
              competitions={competitions.data ?? []}
              onOpenTab={(next) => setTab(next as Tab)}
            />
          )}

          {tab === "competitions" && (
            <div className="quiz-panel-wrap">
              <CompetitionsPanel onOpenLive={openLive} />
            </div>
          )}

          {tab === "questions" && (
            <div className="quiz-panel-wrap">
              <QuestionBankPanel />
            </div>
          )}

          {tab === "participants" && (
            <div className="quiz-panel-wrap space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">Members</p>
                  <p className="text-sm text-slate-500">
                    Select a competition to inspect registrations and live scores.
                  </p>
                </div>
                <select
                  className="h-10 rounded-full border border-slate-200 bg-white px-4 text-sm shadow-sm"
                  value={participantCompetition}
                  onChange={(event) =>
                    setParticipantCompetition(event.target.value)
                  }
                >
                  <option value="">Select competition</option>
                  {(competitions.data ?? []).map((row) => (
                    <option key={row._id} value={row._id}>
                      {row.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="divide-y divide-slate-100">
                {(participants.data ?? []).map((row, index) => {
                  const pendingAppeal = row.appeal?.status === "pending";
                  return (
                    <div
                      key={row._id}
                      className="quiz-list-row px-0! flex-col items-stretch gap-2 sm:flex-row sm:items-center"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="quiz-avatar">
                          {row.displayName.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {row.displayName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {row.academicLevel || "—"} · {row.status}
                            {pendingAppeal ? " · appeal pending" : ""}
                          </p>
                          {pendingAppeal && row.appeal?.message ? (
                            <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                              “{row.appeal.message}”
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {pendingAppeal && (
                          <>
                            <button
                              type="button"
                              className="quiz-chip"
                              disabled={reviewAppeal.isPending}
                              onClick={() =>
                                reviewAppeal.mutate({
                                  participantId: row._id,
                                  decision: "rejected",
                                })
                              }
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              className="quiz-cta"
                              disabled={reviewAppeal.isPending}
                              onClick={() =>
                                reviewAppeal.mutate({
                                  participantId: row._id,
                                  decision: "accepted",
                                })
                              }
                            >
                              Accept appeal
                            </button>
                          </>
                        )}
                        <p className="text-lg font-bold tabular-nums">
                          {row.liveScore}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {participantCompetition &&
                  participants.isSuccess &&
                  (participants.data ?? []).length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-500">
                      No participants registered yet.
                    </p>
                  )}
                {!participantCompetition && (
                  <p className="py-10 text-center text-sm text-slate-500">
                    Choose a competition to load the member list.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === "live" && (
            <div className="quiz-panel-wrap">
              <LiveControlPanel
                initialCompetitionId={liveTarget?.competitionId}
                initialStageId={liveTarget?.stageId}
              />
            </div>
          )}

          {tab === "results" && (
            <div className="quiz-panel-wrap space-y-3">
              <p className="text-sm text-slate-500">
                Export participation and attempt records as JSON for Excel or
                downstream reporting. Leaderboards update from verified
                submissions only.
              </p>
              <div>
                {(competitions.data ?? []).map((row, index) => (
                  <div
                    key={row._id}
                    className="quiz-list-row"
                    style={{ animationDelay: `${index * 55}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="quiz-avatar">
                        {row.title.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{row.title}</p>
                        <p className="text-xs text-slate-500">{row.status}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="quiz-chip"
                      onClick={async () => {
                        try {
                          const payload = await exportCompetitionResults(row._id);
                          const blob = new Blob(
                            [JSON.stringify(payload, null, 2)],
                            { type: "application/json" },
                          );
                          const url = URL.createObjectURL(blob);
                          const anchor = document.createElement("a");
                          anchor.href = url;
                          anchor.download = `${row.title
                            .replace(/\s+/g, "-")
                            .toLowerCase()}-results.json`;
                          anchor.click();
                          URL.revokeObjectURL(url);
                        } catch (error) {
                          console.error(error);
                        }
                      }}
                    >
                      Export
                    </button>
                  </div>
                ))}
                {(competitions.data ?? []).length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-500">
                    No competitions to export yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
