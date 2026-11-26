import type { CSSProperties } from "react";
import { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ClipboardList,
  History,
  Layers3,
  ListOrdered,
  Trophy,
  Users,
} from "lucide-react";
import {
  listClassmates,
  listCompetitions,
  myCompetitionHistory,
} from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import StudentQuizStyles from "./StudentQuizStyles";

export function meta() {
  return [{ title: "Quiz & Competitions · LAPS" }];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function statusBadge(status: string) {
  if (status === "active") return { label: "Live", tone: "live" as const };
  if (status === "registration")
    return { label: "Open", tone: "ok" as const };
  if (status === "completed")
    return { label: "Completed", tone: "ok" as const };
  return { label: status, tone: "mute" as const };
}

const FACE_COUNT = 8;

function qualifierMeta(
  stages: {
    type: string;
    questionCount?: number;
    questionIds?: string[];
    durationMinutes?: number;
  }[],
) {
  const qualifier = stages.find((stage) => stage.type === "qualifier");
  if (!qualifier)
    return `${stages.length} stage${stages.length === 1 ? "" : "s"}`;
  const count =
    qualifier.questionCount ?? qualifier.questionIds?.length ?? 0;
  return `${count} Q · ${qualifier.durationMinutes ?? "—"} min`;
}

export default function StudentQuizzes() {
  const competitions = useQuery({
    queryKey: ["quiz-competitions", "student"],
    queryFn: () => listCompetitions(),
  });
  const history = useQuery({
    queryKey: ["quiz-history"],
    queryFn: myCompetitionHistory,
  });
  const classmates = useQuery({
    queryKey: ["quiz-arena-faces"],
    queryFn: listClassmates,
    staleTime: 60_000,
  });

  const rows = competitions.data ?? [];
  const available = rows.filter((row) =>
    ["registration", "active"].includes(row.status),
  );
  const completed = rows.filter((row) => row.status === "completed");
  const participations = history.data?.participations ?? [];
  const featured = available[0] ?? completed[0] ?? null;
  const boardRows = [...available, ...completed].slice(0, 8);
  const scheduleStages = featured?.stages?.slice(0, 6) ?? [];

  const faces = useMemo(() => {
    const people = classmates.data ?? [];
    return people.slice(0, FACE_COUNT);
  }, [classmates.data]);

  return (
    <DashPage className="sq-shell space-y-0 md:space-y-0">
      <StudentQuizStyles />

      {competitions.isError && (
        <p className="mb-1 text-sm text-destructive">
          {queryError(competitions.error)}
        </p>
      )}

      <div className="sq-bento">
        <section
          className="sq-tile sq-tile--ink sq-hero-copy sq-s-5"
          style={{ "--sq-delay": "20ms" } as CSSProperties}
        >
          <p className="sq-kicker">
            <Trophy className="size-3.5" aria-hidden />
            LAPS Arena
          </p>
          <h1 className="sq-title">Quiz & Competitions</h1>
          <p className="sq-copy">
            Qualifiers and live rounds for the physiotherapy cohort — separate
            from AI Study.
          </p>
          <div className="sq-chip-row mt-4">
            <span className="sq-badge">{rows.length} total</span>
            <span className="sq-badge">{available.length} open</span>
            <span className="sq-badge">{participations.length} yours</span>
          </div>
        </section>

        <section
          className="sq-tile sq-hero-stage sq-s-3"
          style={{ "--sq-delay": "30ms" } as CSSProperties}
          aria-label="Cohort faces"
        >
          <div className="sq-face-field">
            {faces.map((person, index) => (
              <div
                key={person._id}
                className={cn("sq-face", index === 0 && "sq-face--lead")}
                style={
                  { "--sq-face-delay": `${index * 160}ms` } as CSSProperties
                }
                title={person.name}
              >
                {person.image ? (
                  <img src={person.image} alt="" />
                ) : (
                  initials(person.name)
                )}
              </div>
            ))}
            {faces.length === 0 &&
              ["A", "B", "C", "D", "E", "F"].map((label, index) => (
                <div
                  key={`ghost-${label}`}
                  className="sq-face"
                  style={
                    {
                      "--sq-face-delay": `${index * 160}ms`,
                      opacity: 0.55,
                    } as CSSProperties
                  }
                >
                  {label}
                </div>
              ))}
          </div>
          <div className="sq-face-count">
            <i aria-hidden />
            {(classmates.data?.length ?? faces.length) || "—"} in cohort
          </div>
        </section>

        <aside
          className="sq-s-4 sq-metrics"
          style={{ "--sq-delay": "40ms" } as CSSProperties}
        >
          <div className="sq-metric">
            <div className="sq-metric-top">
              <p className="sq-metric-eyebrow">Open now</p>
              <span className="sq-metric-orb" aria-hidden>
                <Layers3 className="size-3.5" />
              </span>
            </div>
            <div className="sq-metric-copy">
              <strong>{available.length}</strong>
              <span>Open boards ready for your cohort</span>
            </div>
            <div className="sq-metric-pill">
              Browse
              <ArrowUpRight className="size-3.5" aria-hidden />
            </div>
          </div>
          <div className="sq-metric sq-metric--ink">
            <div className="sq-metric-top">
              <p className="sq-metric-eyebrow">Your run</p>
              <span className="sq-metric-orb" aria-hidden>
                <Users className="size-3.5" />
              </span>
            </div>
            <div className="sq-metric-copy">
              <strong>{participations.length}</strong>
              <span>Entries across live and past boards</span>
            </div>
            <div className="sq-metric-pill">
              Review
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
              <h2>{featured?.title || "No active board"}</h2>
            </div>
            {featured ? (
              <Link
                to={`/app/quizzes/${featured._id}`}
                className="sq-cta sq-cta--ink"
              >
                Open
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>

          <div className="sq-tile-body">
            {scheduleStages.length === 0 ? (
              <div className="sq-empty-fill">
                No stages published for this board yet.
              </div>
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
                <ClipboardList className="size-3.5" aria-hidden />
                Open path
              </p>
              <h2>Boards you can join</h2>
            </div>
            <span className="sq-badge sq-badge--blue">
              {available.length} open
            </span>
          </div>

          <div className="sq-tile-body">
            {competitions.isLoading ? (
              <div className="sq-empty-fill">Loading competitions…</div>
            ) : available.length === 0 ? (
              <div className="sq-empty-fill">
                No open competitions right now.
              </div>
            ) : (
              <div className="sq-table-wrap">
                <table className="sq-table">
                  <thead>
                    <tr>
                      <th>Competition</th>
                      <th>Status</th>
                      <th>Meta</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {available.map((row) => {
                      const badge = statusBadge(row.status);
                      return (
                        <tr key={row._id}>
                          <td>
                            <Link
                              to={`/app/quizzes/${row._id}`}
                              className="sq-person"
                            >
                              <span className="sq-avatar" aria-hidden>
                                <Trophy className="size-3.5" />
                              </span>
                              <span className="sq-person-copy">
                                <strong>{row.title}</strong>
                                <span>
                                  {row.description || "Academic competition"}
                                </span>
                              </span>
                            </Link>
                          </td>
                          <td>
                            <span
                              className={cn(
                                "sq-badge",
                                badge.tone === "live" && "sq-badge--live",
                                badge.tone === "ok" && "sq-badge--ok",
                              )}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td>
                            <span className="text-xs font-semibold text-(--sq-muted)">
                              {qualifierMeta(row.stages)}
                            </span>
                          </td>
                          <td>
                            <Link
                              to={`/app/quizzes/${row._id}`}
                              className="sq-cta sq-cta--outline"
                              aria-label={`Open ${row.title}`}
                            >
                              <ArrowUpRight className="size-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section
          className="sq-tile sq-s-5"
          style={{ "--sq-delay": "85ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">Path map</p>
              <h2>How arenas run</h2>
            </div>
          </div>
          <div className="sq-map">
            <div className="sq-map-cell sq-map-cell--ink">
              <strong>1. Register</strong>
              <span>Join an open board</span>
            </div>
            <div className="sq-map-cell sq-map-cell--blue">
              <strong>2. Qualify</strong>
              <span>Timed attempt</span>
            </div>
            <div className="sq-map-cell sq-map-cell--soft">
              <strong>3. Compete</strong>
              <span>Live lobby</span>
            </div>
            <div className="sq-map-cell sq-map-cell--soft">
              <strong>Climb</strong>
              <span>Leaderboard</span>
            </div>
            <div className="sq-map-cell sq-map-cell--soft">
              <strong>{rows.length || "—"}</strong>
              <span>Total boards</span>
            </div>
          </div>
        </section>

        <section
          className="sq-tile sq-s-7"
          style={{ "--sq-delay": "100ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">Board focus</p>
              <h2>Competition list</h2>
            </div>
            <span className="sq-badge sq-badge--mute">{boardRows.length}</span>
          </div>

          <div className="sq-tile-body">
            {boardRows.length === 0 ? (
              <div className="sq-empty-fill">
                Competitions appear here once published.
              </div>
            ) : (
              <div className="sq-table-wrap">
                <table className="sq-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Mode</th>
                      <th>Stages</th>
                      <th>Readiness</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boardRows.map((row) => {
                      const openCount = row.stages.filter(
                        (stage) => stage.status === "open",
                      ).length;
                      const pct = Math.round(
                        (openCount / Math.max(1, row.stages.length)) * 100,
                      );
                      const badge = statusBadge(row.status);
                      return (
                        <tr key={`board-${row._id}`}>
                          <td>
                            <Link
                              to={`/app/quizzes/${row._id}`}
                              className="sq-person"
                            >
                              <span className="sq-person-copy">
                                <strong>{row.title}</strong>
                                <span>{formatWhen(row.updatedAt)}</span>
                              </span>
                            </Link>
                          </td>
                          <td>
                            <span className="sq-badge sq-badge--mute">
                              {row.mode}
                            </span>
                          </td>
                          <td>
                            <span
                              className={cn(
                                "sq-badge",
                                badge.tone === "live" && "sq-badge--live",
                                badge.tone === "ok" && "sq-badge--ok",
                              )}
                            >
                              {row.stages.length} · {badge.label}
                            </span>
                          </td>
                          <td>
                            <div className="sq-progress">
                              <div className="sq-progress-track">
                                <div
                                  className={cn(
                                    "sq-progress-fill",
                                    pct >= 70
                                      ? "sq-progress-fill--ok"
                                      : "sq-progress-fill--ink",
                                  )}
                                  style={{ width: `${Math.max(8, pct)}%` }}
                                />
                              </div>
                              <em>{pct}%</em>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section
          className="sq-tile sq-s-12"
          style={{ "--sq-delay": "115ms" } as CSSProperties}
        >
          <div className="sq-tile-head">
            <div>
              <p className="sq-kicker">
                <History className="size-3.5" aria-hidden />
                Your activity
              </p>
              <h2>Participation history</h2>
            </div>
            <span className="sq-badge sq-badge--mute">
              {participations.length}
            </span>
          </div>

          <div className="sq-tile-body">
            {history.isSuccess && participations.length === 0 ? (
              <div className="sq-empty-fill">
                Register for a board to start your arena history.
              </div>
            ) : (
              <div className="sq-table-wrap">
                <table className="sq-table">
                  <thead>
                    <tr>
                      <th>Competition</th>
                      <th>Status</th>
                      <th>Best result</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {participations.slice(0, 8).map((row) => {
                      const result = row.stageResults?.[0];
                      const pct = result?.percent ?? 0;
                      return (
                        <tr key={row._id}>
                          <td>
                            <Link
                              to={
                                row.competition?._id
                                  ? `/app/quizzes/${row.competition._id}`
                                  : "/app/quizzes"
                              }
                              className="sq-person"
                            >
                              <span className="sq-avatar" aria-hidden>
                                <History className="size-3.5" />
                              </span>
                              <span className="sq-person-copy">
                                <strong>
                                  {row.competition?.title || "Competition"}
                                </strong>
                                <span>
                                  {row.status.replaceAll("_", " ")}
                                </span>
                              </span>
                            </Link>
                          </td>
                          <td>
                            <span className="sq-badge sq-badge--blue">
                              {row.status}
                            </span>
                          </td>
                          <td>
                            {result ? (
                              <div className="sq-progress max-w-36">
                                <div className="sq-progress-track">
                                  <div
                                    className="sq-progress-fill sq-progress-fill--ok"
                                    style={{
                                      width: `${Math.max(8, Math.min(100, pct))}%`,
                                    }}
                                  />
                                </div>
                                <em>
                                  {result.score}
                                  {result.percent != null
                                    ? ` · ${result.percent}%`
                                    : ""}
                                </em>
                              </div>
                            ) : (
                              <span className="text-xs text-(--sq-muted)">
                                No scored attempt
                              </span>
                            )}
                          </td>
                          <td>
                            <Link
                              to={
                                row.competition?._id
                                  ? `/app/quizzes/${row.competition._id}`
                                  : "/app/quizzes"
                              }
                              className="sq-cta sq-cta--outline"
                            >
                              View
                              <ArrowUpRight className="size-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashPage>
  );
}
