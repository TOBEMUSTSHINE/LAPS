import { useMemo, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Hash,
  Layers3,
  Mail,
  Percent,
  Radio,
  Shield,
  ShieldAlert,
  Trophy,
  UserRound,
  Users,
  ListOrdered,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  appealQuizDisqualification,
  competitionLeaderboard,
  getCompetition,
  registerForCompetition,
  startQuizAttempt,
} from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { DashPage } from "@/components/dashboard/shell";
import type { QuizLeaderboardEntry } from "@/types";
import StudentQuizStyles from "./StudentQuizStyles";

export function meta() {
  return [{ title: "Competition · LAPS" }];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

const SCORE_SEGMENTS = 14;

function ScoreMeter({
  percent,
  score,
}: {
  percent?: number | null;
  score: number;
}) {
  const filled =
    percent != null
      ? Math.max(
          0,
          Math.min(SCORE_SEGMENTS, Math.round((percent / 100) * SCORE_SEGMENTS)),
        )
      : Math.max(
          0,
          Math.min(SCORE_SEGMENTS, Math.round((score / 100) * SCORE_SEGMENTS)),
        );

  return (
    <div className="min-w-0 flex-1 pt-1">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[0.7rem] font-semibold lowercase tracking-wide text-slate-400">
          exp.
        </span>
        <span className="text-[0.7rem] font-bold tabular-nums text-(--sq-ink)">
          {percent != null ? `${percent}%` : score}
        </span>
      </div>
      <div className="flex h-5 items-end gap-0.75" aria-hidden>
        {Array.from({ length: SCORE_SEGMENTS }, (_, index) => {
          const active = index < filled;
          return (
            <span
              key={index}
              className={cn(
                "h-full flex-1 rounded-full",
                active ? "bg-(--sq-brand)" : "bg-(--sq-soft)",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function QuizDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [selectedEntry, setSelectedEntry] =
    useState<QuizLeaderboardEntry | null>(null);
  const [appealMessage, setAppealMessage] = useState("");

  const competition = useQuery({
    queryKey: ["quiz-competition", id],
    queryFn: () => getCompetition(id),
    enabled: Boolean(id),
  });
  const leaderboard = useQuery({
    queryKey: ["quiz-leaderboard", id],
    queryFn: () => competitionLeaderboard(id),
    enabled: Boolean(id),
  });

  const register = useMutation({
    mutationFn: () => registerForCompetition(id),
    onSuccess: () => {
      toast.success("Registered");
      void client.invalidateQueries({ queryKey: ["quiz-competition", id] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const start = useMutation({
    mutationFn: (input: { stageId: string; practice?: boolean }) =>
      startQuizAttempt(id, input),
    onSuccess: (attempt) => {
      navigate(`/app/quizzes/${id}/attempt/${attempt._id}`);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const appeal = useMutation({
    mutationFn: () =>
      appealQuizDisqualification(id, { message: appealMessage.trim() }),
    onSuccess: () => {
      toast.success("Appeal sent to administrators");
      setAppealMessage("");
      void client.invalidateQueries({ queryKey: ["quiz-competition", id] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const data = competition.data;
  const scheduleStages = useMemo(
    () => data?.stages.slice(0, 8) ?? [],
    [data?.stages],
  );

  if (competition.isLoading) {
    return (
      <DashPage className="sq-shell">
        <StudentQuizStyles />
        <div className="sq-tile">
          <div className="sq-empty-fill">Loading competition…</div>
        </div>
      </DashPage>
    );
  }

  if (!data) {
    return (
      <DashPage className="sq-shell">
        <StudentQuizStyles />
        <div className="sq-tile">
          <p className="text-sm text-destructive">
            {queryError(competition.error) || "Competition not found"}
          </p>
        </div>
      </DashPage>
    );
  }

  const participation = data.participation;
  const check = data.eligibilityCheck;
  const entries = leaderboard.data?.entries ?? [];
  const top = entries[0];
  const boardFaces = entries.slice(0, 7);
  const hasProctor = data.stages.some(
    (stage) => stage.type === "qualifier" && stage.proctoring?.enabled,
  );
  const appealStatus = participation?.appeal?.status || "none";
  const isDisqualified = participation?.status === "disqualified";

  return (
    <DashPage className="sq-shell space-y-0 md:space-y-0">
      <StudentQuizStyles />

      <div className="sq-bento">
        <section
          className="sq-tile sq-tile--ash sq-tile--fit sq-comp sq-s-8"
          style={{ "--sq-delay": "20ms" } as CSSProperties}
        >
          <div className="sq-comp-head">
            <Link to="/app/quizzes" className="sq-back sq-back--inset">
              <span className="sq-back-icon" aria-hidden>
                <ArrowLeft className="size-3.5" strokeWidth={2.5} />
              </span>
              Back
            </Link>
            <div className="sq-chip-row">
              <span className="sq-badge">{data.status}</span>
              <span className="sq-badge">{data.mode}</span>
              {participation && (
                <span className="sq-badge">You · {participation.status}</span>
              )}
            </div>
          </div>

          <p className="sq-kicker">
            <Trophy className="size-3.5" aria-hidden />
            Competition
          </p>
          <h1 className="sq-title">{data.title}</h1>
          <p className="sq-copy">
            {data.description ||
              "Academic competition with qualifier and live stages."}
          </p>

          <div className="sq-comp-actions">
            {!participation ? (
              <button
                type="button"
                className="sq-cta sq-cta--ink"
                disabled={!check?.canRegister || register.isPending}
                onClick={() => register.mutate()}
              >
                <ClipboardCheck className="size-4" aria-hidden />
                Register to participate
              </button>
            ) : (
              <span className="sq-cta sq-cta--soft pointer-events-none">
                <UserRound className="size-4" aria-hidden />
                Registered · {participation.status}
              </span>
            )}
            {boardFaces.length > 0 && (
              <div className="sq-comp-faces" aria-label="Board participants">
                {boardFaces.map((entry, index) => (
                  <div
                    key={entry.userId}
                    className={cn("sq-face", index === 0 && "sq-face--lead")}
                    title={entry.displayName}
                  >
                    {entry.image ? (
                      <img src={entry.image} alt="" />
                    ) : (
                      initials(entry.displayName)
                    )}
                  </div>
                ))}
                {entries.length > boardFaces.length && (
                  <div className="sq-face" title="More on the board">
                    +{entries.length - boardFaces.length}
                  </div>
                )}
              </div>
            )}
          </div>

          {check && !check.canRegister && !participation && (
            <ul className="sq-comp-reasons">
              {check.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}

          {hasProctor && (
            <div className="sq-warn" role="status">
              <ShieldAlert className="size-3.5 shrink-0" aria-hidden />
              <p>
                <strong>Proctored.</strong> Keep your webcam on with only your
                face in frame. Leaving the page, copying, screenshots, phone
                photos, unauthorised devices, looking away, or another person
                appearing may lead to immediate disqualification.
              </p>
            </div>
          )}

          {isDisqualified && (
            <div className="sq-appeal">
              <p className="sq-kicker">Disqualified — appeal</p>
              {appealStatus === "pending" ? (
                <p className="mt-2 text-sm text-(--sq-text)">
                  Your appeal is with administrators for consideration.
                </p>
              ) : appealStatus === "accepted" ? (
                <p className="mt-2 text-sm text-(--sq-text)">
                  Appeal accepted. You can continue where the board allows.
                </p>
              ) : appealStatus === "rejected" ? (
                <p className="mt-2 text-sm text-(--sq-text)">
                  Appeal rejected
                  {participation?.appeal?.adminNote
                    ? `: ${participation.appeal.adminNote}`
                    : "."}
                </p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-(--sq-muted)">
                    Explain what happened. Admins will review your case.
                  </p>
                  <textarea
                    value={appealMessage}
                    onChange={(event) => setAppealMessage(event.target.value)}
                    placeholder="I believe this disqualification was incorrect because…"
                    maxLength={1200}
                  />
                  <button
                    type="button"
                    className="sq-cta sq-cta--ink mt-2"
                    disabled={
                      appeal.isPending || appealMessage.trim().length < 12
                    }
                    onClick={() => appeal.mutate()}
                  >
                    {appeal.isPending
                      ? "Sending…"
                      : "Appeal to admin"}
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        <aside
          className="sq-s-4 sq-metrics"
          style={{ "--sq-delay": "35ms" } as CSSProperties}
        >
          <div className="sq-metric">
            <div className="sq-metric-top">
              <p className="sq-metric-eyebrow">Board map</p>
              <span className="sq-metric-orb" aria-hidden>
                <Layers3 className="size-3.5" />
              </span>
            </div>
            <div className="sq-metric-copy">
              <strong>{data.stages.length}</strong>
              <span>Stages in this competition</span>
            </div>
            <div className="sq-metric-pill">
              Stages
              <ArrowUpRight className="size-3.5" aria-hidden />
            </div>
          </div>
          <div className="sq-metric sq-metric--ink">
            <div className="sq-metric-top">
              <p className="sq-metric-eyebrow">Cohort</p>
              <span className="sq-metric-orb" aria-hidden>
                <Users className="size-3.5" />
              </span>
            </div>
            <div className="sq-metric-copy">
              <strong>{entries.length}</strong>
              <span>Students currently on this board</span>
            </div>
            <div className="sq-metric-pill">
              On board
              <ArrowUpRight className="size-3.5" aria-hidden />
            </div>
          </div>
        </aside>

        <section
          className="sq-tile sq-s-5"
          style={{ "--sq-delay": "55ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">
                <ListOrdered className="size-3.5" aria-hidden />
                Stage schedule
              </p>
              <h2>Board progression</h2>
            </div>
            <span className="sq-badge sq-badge--mute">
              {data.stages.length}
            </span>
          </div>
          <div className="sq-tile-body">
            {scheduleStages.length === 0 ? (
              <div className="sq-empty-fill">No stages published yet.</div>
            ) : (
              <ol className="sq-schedule">
                {scheduleStages.map((stage, index) => {
                  const open = stage.status === "open";
                  const done = stage.status === "completed";
                  return (
                    <li
                      key={stage._id}
                      className={cn(
                        "sq-schedule-item",
                        open && "is-open",
                        done && "is-done",
                      )}
                    >
                      <span className="sq-schedule-index" aria-hidden>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="sq-schedule-copy">
                        <strong>{stage.name}</strong>
                        <span>
                          {stage.type === "live"
                            ? "Live round"
                            : stage.type === "qualifier"
                              ? "Qualifier"
                              : stage.type}{" "}
                          · {stage.status}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "sq-schedule-tag",
                          open && "is-open",
                          done && "is-done",
                        )}
                      >
                        {open ? "Open" : done ? "Done" : stage.status}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>

        <section
          className="sq-tile sq-s-7"
          style={{ "--sq-delay": "70ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">
                <BookOpen className="size-3.5" aria-hidden />
                Board focus
              </p>
              <h2>Briefing</h2>
            </div>
            {!participation ? (
              <button
                type="button"
                className="sq-cta sq-cta--ink"
                disabled={!check?.canRegister || register.isPending}
                onClick={() => register.mutate()}
              >
                Register
                <ArrowUpRight className="size-3.5" aria-hidden />
              </button>
            ) : (
              <span className="sq-badge sq-badge--ok">Joined</span>
            )}
          </div>

          <div className="sq-tile-body">
            <div className="sq-brief">
              {data.instructions ||
                data.description ||
                "Follow on-screen guidance for each stage."}
            </div>
            {data.rules ? (
              <div className="sq-brief">
                <p className="sq-kicker mb-1.5">Rules</p>
                <p className="m-0 whitespace-pre-wrap">{data.rules}</p>
              </div>
            ) : null}
            <div className="sq-map">
              <div className="sq-map-cell sq-map-cell--ink">
                <strong>Register</strong>
                <span>{participation ? "Done" : "Join first"}</span>
              </div>
              <div className="sq-map-cell sq-map-cell--blue">
                <strong>Qualify</strong>
                <span>Timed attempt</span>
              </div>
              <div className="sq-map-cell sq-map-cell--soft">
                <strong>Compete</strong>
                <span>Live lobby</span>
              </div>
              <div className="sq-map-cell sq-map-cell--soft">
                <strong>Board</strong>
                <span>{entries.length} ranked</span>
              </div>
              <div className="sq-map-cell sq-map-cell--soft">
                <strong>{data.stages.length}</strong>
                <span>Stages</span>
              </div>
            </div>
          </div>
        </section>

        <section
          className="sq-tile sq-s-12"
          style={{ "--sq-delay": "85ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">
                <Radio className="size-3.5" aria-hidden />
                Stage path
              </p>
              <h2>Actions</h2>
            </div>
            <span className="sq-badge">{data.stages.length} stages</span>
          </div>

          {data.stages.length === 0 ? (
            <div className="sq-empty-fill">No stages published yet.</div>
          ) : (
            <div className="sq-stage-grid">
              {data.stages.map((stage, index) => {
                const isLive = stage.type === "live";
                const isOpen = stage.status === "open";
                return (
                  <article
                    key={stage._id}
                    className={cn(
                      "sq-stage-card",
                      isLive && isOpen && "sq-stage-card--live",
                    )}
                    style={
                      {
                        "--sq-delay": `${90 + index * 30}ms`,
                      } as CSSProperties
                    }
                  >
                    <div className="sq-chip-row">
                      <span
                        className={cn(
                          "sq-badge",
                          isOpen ? "sq-badge--ok" : "sq-badge--mute",
                        )}
                      >
                        {stage.status}
                      </span>
                      <span className="sq-badge">{stage.type}</span>
                    </div>
                    <h3>{stage.name}</h3>
                    <p>
                      {stage.questionCount ?? stage.questionIds?.length ?? 0}{" "}
                      questions
                      {stage.type !== "live"
                        ? ` · ${stage.durationMinutes} min · ${stage.maxAttempts} attempt(s)`
                        : ` · ${stage.answeringDurationSec}s / question`}
                      {stage.qualification?.minPercent != null
                        ? ` · qualify ${stage.qualification.minPercent}%+`
                        : ""}
                    </p>
                    <div className="sq-stage-actions">
                      {["qualifier", "practice"].includes(stage.type) && (
                        <>
                          <button
                            type="button"
                            className={cn(
                              "sq-cta",
                              isLive && isOpen
                                ? "sq-cta--ghost"
                                : "sq-cta--ink",
                            )}
                            disabled={
                              !participation ||
                              participation.status === "disqualified" ||
                              start.isPending
                            }
                            onClick={() =>
                              start.mutate({ stageId: stage._id })
                            }
                          >
                            Start{" "}
                            {stage.type === "practice"
                              ? "practice"
                              : "qualifier"}
                          </button>
                          {stage.type === "qualifier" && (
                            <button
                              type="button"
                              className={cn(
                                "sq-cta",
                                isLive && isOpen
                                  ? "sq-cta--ghost"
                                  : "sq-cta--outline",
                              )}
                              disabled={start.isPending}
                              onClick={() =>
                                start.mutate({
                                  stageId: stage._id,
                                  practice: true,
                                })
                              }
                            >
                              Practice
                            </button>
                          )}
                        </>
                      )}
                      {stage.type === "live" && (
                        <Link
                          to={`/app/quizzes/${id}/live`}
                          className="sq-cta sq-cta--blue"
                        >
                          Join live lobby
                          <ArrowUpRight className="size-4" aria-hidden />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section
          className="sq-tile sq-s-12"
          style={{ "--sq-delay": "110ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">
                <Trophy className="size-3.5" aria-hidden />
                Leaderboard
              </p>
              <h2>Board standings</h2>
            </div>
            {leaderboard.data?.mode ? (
              <span className="sq-badge">{leaderboard.data.mode}</span>
            ) : null}
          </div>

          {top && (
            <div className="sq-lead mb-3">
              <Avatar
                size="sm"
                className="size-11 border-2 border-white shadow-sm"
              >
                {top.image ? (
                  <AvatarImage src={top.image} alt={top.displayName} />
                ) : null}
                <AvatarFallback className="bg-[#012360] text-xs font-bold text-white">
                  {initials(top.displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-(--sq-ink)">
                  {top.displayName}
                </p>
                <p className="text-xs text-(--sq-muted)">
                  Leading · #{top.rank} · {top.score}
                  {top.percent != null ? ` (${top.percent}%)` : ""}
                </p>
              </div>
              <div className="sq-progress max-w-28">
                <div className="sq-progress-track">
                  <div
                    className="sq-progress-fill sq-progress-fill--ink"
                    style={{
                      width: `${Math.max(8, Math.min(100, top.percent ?? 70))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {entries.length === 0 ? (
            <div className="sq-empty-fill">No verified results yet.</div>
          ) : (
            <div className="sq-table-wrap">
              <table className="sq-table">
                <thead>
                  <tr>
                    <th>Participant</th>
                    <th>Rank</th>
                    <th>Progress</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.slice(0, 12).map((entry) => {
                    const pct =
                      entry.percent != null
                        ? entry.percent
                        : Math.min(100, Math.round(entry.score));
                    const podium = entry.rank <= 3;
                    return (
                      <tr key={entry.userId}>
                        <td>
                          <button
                            type="button"
                            className="sq-row-link"
                            onClick={() => setSelectedEntry(entry)}
                          >
                            <Avatar
                              size="sm"
                              className="shrink-0 ring-2 ring-offset-1 ring-offset-white ring-slate-200"
                            >
                              {entry.image ? (
                                <AvatarImage
                                  src={entry.image}
                                  alt={entry.displayName}
                                />
                              ) : null}
                              <AvatarFallback className="bg-(--sq-soft) text-[0.7rem] font-semibold text-(--sq-ink)">
                                {initials(entry.displayName)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="sq-person-copy">
                              <strong>{entry.displayName}</strong>
                              <span>
                                {entry.academicLevel ||
                                  entry.status?.replaceAll("_", " ") ||
                                  "Participant"}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td>
                          <span
                            className={cn(
                              "sq-badge",
                              podium ? "sq-badge--blue" : "sq-badge--mute",
                            )}
                          >
                            #{entry.rank}
                          </span>
                        </td>
                        <td>
                          <div className="sq-progress max-w-32">
                            <div className="sq-progress-track">
                              <div
                                className="sq-progress-fill sq-progress-fill--ink"
                                style={{
                                  width: `${Math.max(8, Math.min(100, pct))}%`,
                                }}
                              />
                            </div>
                            <em>{pct}%</em>
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="sq-cta sq-cta--outline"
                            onClick={() => setSelectedEntry(entry)}
                          >
                            {entry.score}
                            <ArrowUpRight className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Dialog
        open={Boolean(selectedEntry)}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null);
        }}
      >
        <DialogContent
          showCloseButton
          className="overflow-hidden rounded-[28px] p-0 sm:max-w-md"
        >
          {selectedEntry && (
            <>
              <div className="relative bg-[#012360] px-6 pb-12 pt-8 text-white">
                <DialogHeader className="items-center text-center">
                  <DialogTitle className="sr-only">
                    {selectedEntry.displayName}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Leaderboard participant details
                  </DialogDescription>
                  <Avatar className="size-20 shadow-lg ring-4 ring-white/20">
                    {selectedEntry.image ? (
                      <AvatarImage
                        src={selectedEntry.image}
                        alt={selectedEntry.displayName}
                        className="object-cover"
                      />
                    ) : null}
                    <AvatarFallback className="bg-white/15 text-lg font-semibold text-white">
                      {initials(selectedEntry.displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <p className="mt-3 text-lg font-semibold tracking-tight">
                    {selectedEntry.displayName}
                  </p>
                  <p className="text-sm capitalize text-white/70">
                    {[
                      selectedEntry.status?.replaceAll("_", " "),
                      leaderboard.data?.mode,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Participant"}
                  </p>
                </DialogHeader>
              </div>

              <div className="-mt-8 space-y-4 px-5 pb-5">
                <div className="rounded-[22px] border border-black/5 bg-background p-3 shadow-sm">
                  <div className="mb-3 px-2 pt-1">
                    <ScoreMeter
                      percent={selectedEntry.percent}
                      score={selectedEntry.score}
                    />
                  </div>

                  <div className="mb-3 grid grid-cols-3 divide-x divide-border/70 border-y border-border/70 py-3">
                    <div className="px-2 text-center">
                      <p className="text-base font-bold tabular-nums text-(--sq-ink)">
                        {selectedEntry.score}
                      </p>
                      <p className="text-[0.65rem] font-medium text-muted-foreground">
                        Score
                      </p>
                    </div>
                    <div className="px-2 text-center">
                      <p className="text-base font-bold tabular-nums text-(--sq-ink)">
                        #{selectedEntry.rank}
                      </p>
                      <p className="text-[0.65rem] font-medium text-muted-foreground">
                        Rank
                      </p>
                    </div>
                    <div className="px-2 text-center">
                      <p className="text-base font-bold tabular-nums text-(--sq-ink)">
                        {selectedEntry.percent != null
                          ? `${selectedEntry.percent}%`
                          : selectedEntry.correct != null
                            ? selectedEntry.correct
                            : "—"}
                      </p>
                      <p className="text-[0.65rem] font-medium text-muted-foreground">
                        {selectedEntry.percent != null
                          ? "Percent"
                          : selectedEntry.correct != null
                            ? "Correct"
                            : "Result"}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {(
                      [
                        selectedEntry.email
                          ? {
                              icon: Mail,
                              label: "Email",
                              value: selectedEntry.email,
                            }
                          : null,
                        {
                          icon: Shield,
                          label: "Status",
                          value:
                            selectedEntry.status?.replaceAll("_", " ") ||
                            "Joined",
                        },
                        selectedEntry.academicLevel
                          ? {
                              icon: UserRound,
                              label: "Level",
                              value: selectedEntry.academicLevel,
                            }
                          : null,
                        {
                          icon: Hash,
                          label: "Rank",
                          value: `#${selectedEntry.rank}`,
                        },
                        selectedEntry.percent != null
                          ? {
                              icon: Percent,
                              label: "Percent",
                              value: `${selectedEntry.percent}%`,
                            }
                          : {
                              icon: Trophy,
                              label: "Score",
                              value: String(selectedEntry.score),
                            },
                        selectedEntry.submittedAt
                          ? {
                              icon: Calendar,
                              label: "Submitted",
                              value: formatWhen(selectedEntry.submittedAt),
                            }
                          : null,
                      ].filter(Boolean) as {
                        icon: typeof Mail;
                        label: string;
                        value: string;
                      }[]
                    ).map((fact) => (
                      <li
                        key={fact.label}
                        className="flex items-start gap-3 rounded-2xl px-2 py-1.5"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-(--sq-soft) text-(--sq-ink)">
                          <fact.icon className="size-3.5" />
                        </span>
                        <span className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {fact.label}
                          </p>
                          <p className="truncate text-sm font-medium capitalize text-(--sq-ink)">
                            {fact.value}
                          </p>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  type="button"
                  className="h-11 w-full rounded-full bg-[#012360] hover:bg-[#0d357d]"
                  onClick={() => setSelectedEntry(null)}
                >
                  <UserRound className="size-4" />
                  Done
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashPage>
  );
}
