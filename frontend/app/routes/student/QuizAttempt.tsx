import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  ShieldAlert,
  Trophy,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  appealQuizDisqualification,
  getQuizAttempt,
  saveQuizAnswer,
  submitQuizAttempt,
  syncQuizTimer,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { useQuizProctoring } from "@/hooks/useQuizProctoring";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Proctored quiz · LAPS" }];
}

function formatMs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function QuizAttemptPage() {
  const { id = "", attemptId = "" } = useParams();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [done, setDone] = useState(false);
  const [briefingAccepted, setBriefingAccepted] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [appealMessage, setAppealMessage] = useState("");
  const [appealSent, setAppealSent] = useState(false);
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof getQuizAttempt>
  > | null>(null);
  const hadPositiveTime = useRef(false);
  const submittingExpiry = useRef(false);

  const attempt = useQuery({
    queryKey: ["quiz-attempt", attemptId],
    queryFn: () => getQuizAttempt(attemptId),
    enabled: Boolean(attemptId),
    refetchOnWindowFocus: false,
  });

  const hydratedAttemptId = useRef<string | null>(null);

  useEffect(() => {
    hadPositiveTime.current = false;
    submittingExpiry.current = false;
    hydratedAttemptId.current = null;
    setRemainingMs(null);
    setBriefingAccepted(false);
    setDone(false);
    setResult(null);
    setConfirmSubmitOpen(false);
  }, [attemptId]);

  // Hydrate once per attempt payload identity — avoid clobbering local answers/timer.
  useEffect(() => {
    if (!attempt.data) return;
    const payloadId = String(attempt.data._id);
    const isFresh = hydratedAttemptId.current !== payloadId;
    if (isFresh) {
      hydratedAttemptId.current = payloadId;
      const nextRemaining = Math.max(0, attempt.data.remainingMs);
      setRemainingMs(nextRemaining);
      if (nextRemaining > 0) hadPositiveTime.current = true;
      const map: Record<string, string | null> = {};
      for (const row of attempt.data.responses) {
        map[String(row.questionId)] = row.selectedKey ?? null;
      }
      setAnswers(map);
    }
    if (attempt.data.status !== "in_progress") {
      setDone(true);
      setResult(attempt.data);
      setBriefingAccepted(true);
    } else if (attempt.data.proctoring?.enabled === false) {
      setBriefingAccepted(true);
    }
  }, [attempt.data]);

  useEffect(() => {
    if (done || !attemptId || !briefingAccepted || remainingMs == null) return;
    const tick = window.setInterval(() => {
      setRemainingMs((value) => {
        if (value == null) return value;
        const next = Math.max(0, value - 1000);
        if (next > 0) hadPositiveTime.current = true;
        return next;
      });
    }, 1000);
    const sync = window.setInterval(() => {
      void syncQuizTimer(attemptId).then((payload) => {
        const next = Math.max(0, payload.remainingMs);
        setRemainingMs((current) => {
          if (current == null) return next;
          // Avoid tiny server/client drift thrashing the clock UI.
          if (Math.abs(current - next) < 1500) return current;
          return next;
        });
        if (next > 0) hadPositiveTime.current = true;
        if (payload.status !== "in_progress") {
          void getQuizAttempt(attemptId).then((fresh) => {
            setDone(true);
            setResult(fresh);
          });
        }
      });
    }, 15000);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(sync);
    };
  }, [attemptId, briefingAccepted, done, remainingMs == null]);

  useEffect(() => {
    if (
      done ||
      !briefingAccepted ||
      !attemptId ||
      remainingMs !== 0 ||
      !hadPositiveTime.current ||
      attempt.data?.status !== "in_progress" ||
      submittingExpiry.current
    ) {
      return;
    }
    submittingExpiry.current = true;
    void submitQuizAttempt(attemptId)
      .then((fresh) => {
        setDone(true);
        setResult(fresh);
        toast.message("Time expired — submitted automatically");
      })
      .catch(() => {
        submittingExpiry.current = false;
      });
  }, [
    attempt.data?.status,
    attemptId,
    briefingAccepted,
    done,
    remainingMs,
  ]);

  const onDisqualified = useCallback(
    (reason?: string) => {
      setConfirmSubmitOpen(false);
      setDone(true);
      toast.error(reason || "Disqualified for proctoring violation");
      void getQuizAttempt(attemptId).then(setResult);
    },
    [attemptId],
  );

  const onWarning = useCallback((message: string) => {
    toast.warning(message);
  }, []);

  const proctoring = attempt.data?.proctoring;
  const proctoringLive =
    briefingAccepted &&
    !done &&
    Boolean(
      proctoring?.enabled !== false && attempt.data?.status === "in_progress",
    );

  const submit = useMutation({
    mutationFn: () => submitQuizAttempt(attemptId),
    onSuccess: (fresh) => {
      setConfirmSubmitOpen(false);
      setDone(true);
      setResult(fresh);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const appeal = useMutation({
    mutationFn: () =>
      appealQuizDisqualification(id, { message: appealMessage.trim() }),
    onSuccess: () => {
      setAppealSent(true);
      toast.success("Appeal sent to administrators");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const {
    videoRef,
    canvasRef,
    webcamError,
    faceStatus,
    enterFullscreen,
  } = useQuizProctoring({
    attemptId,
    enabled: proctoringLive,
    // Pause while confirming/submitting so dialog focus never auto-disqualifies.
    paused: confirmSubmitOpen || submit.isPending,
    requireWebcam: proctoring?.requireWebcam !== false,
    requireFullscreen: proctoring?.requireFullscreen !== false,
    blockCopyPaste: proctoring?.blockCopyPaste !== false,
    onDisqualified,
    onWarning,
  });

  const save = useMutation({
    mutationFn: (input: { questionId: string; selectedKey: string | null }) =>
      saveQuizAnswer(attemptId, input),
    // Local timer is authoritative during the attempt — ignore save remainingMs
    // so option clicks never jump the clock / reflow the header.
    onError: (error) => toast.error(queryError(error)),
  });

  const questions = attempt.data?.questions ?? result?.questions ?? [];
  const current = questions[index];
  const answeredCount = useMemo(
    () => Object.values(answers).filter((value) => value != null).length,
    [answers],
  );

  if (attempt.isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white text-sm text-muted-foreground">
        Preparing secure exam environment…
      </div>
    );
  }

  if (attempt.isError) {
    return (
      <div className="mx-auto max-w-lg space-y-3 bg-white p-6">
        <p className="text-destructive">{queryError(attempt.error)}</p>
        <Button asChild variant="outline">
          <Link to={`/app/quizzes/${id}`}>Back</Link>
        </Button>
      </div>
    );
  }

  if (done && result) {
    const disqualified = result.status === "disqualified";
    const pending = !disqualified && Boolean(result.resultPending);
    const percent = Math.max(0, Math.min(100, result.percent ?? 0));
    const score = result.score ?? 0;
    const total = result.totalPossible ?? 0;
    const ring = 2 * Math.PI * 54;
    const ringOffset = ring - (ring * percent) / 100;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f3f5f9] px-4 py-10">
        <div className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-[rgba(1,35,96,0.06)] bg-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.35)]">
          <div
            className={cn(
              "px-6 pb-8 pt-8 text-center",
              disqualified
                ? "bg-linear-to-br from-red-600 to-red-700 text-white"
                : pending
                  ? "bg-linear-to-br from-[#012360] via-[#0d357d] to-[#1d4ed8] text-white"
                  : "bg-linear-to-br from-[#012360] via-[#0d357d] to-[#1d4ed8] text-white",
            )}
          >
            <span
              className={cn(
                "mx-auto mb-4 grid size-14 place-items-center rounded-2xl",
                disqualified
                  ? "bg-white/15"
                  : pending
                    ? "bg-white/15"
                    : "bg-[#E8A317] text-[#012360]",
              )}
            >
              {disqualified ? (
                <XCircle className="size-7" strokeWidth={2.25} />
              ) : pending ? (
                <Clock3 className="size-7" strokeWidth={2.25} />
              ) : (
                <CheckCircle2 className="size-7" strokeWidth={2.25} />
              )}
            </span>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/70">
              LAPS Arena
            </p>
            <h1 className="mt-1.5 text-[1.45rem] font-bold tracking-tight">
              {disqualified
                ? "Disqualified"
                : pending
                  ? "Attempt received"
                  : "Attempt submitted"}
            </h1>
            <p className="mx-auto mt-2 max-w-[28ch] text-sm leading-relaxed text-white/75">
              {disqualified
                ? result.disqualifiedReason ||
                  "This attempt was closed for a proctoring violation."
                : pending
                  ? "Your answers are saved. Scores will appear when an admin releases results."
                  : "Your qualifier answers are locked in. Here’s how you scored."}
            </p>
          </div>

          <div className="space-y-5 px-6 py-6">
            {disqualified ? (
              <div className="space-y-3 rounded-[1.15rem] bg-red-50 px-4 py-4">
                <p className="text-center text-sm font-semibold text-red-700">
                  This attempt cannot continue. You may appeal for admin
                  consideration.
                </p>
                {appealSent ? (
                  <p className="text-center text-xs font-semibold text-[#012360]">
                    Appeal submitted — waiting for review.
                  </p>
                ) : (
                  <>
                    <textarea
                      className="min-h-18 w-full rounded-xl border border-red-100 bg-white px-3 py-2 text-sm text-[#012360] outline-none focus:border-[#012360]/40"
                      placeholder="Explain why this should be reconsidered…"
                      value={appealMessage}
                      onChange={(event) => setAppealMessage(event.target.value)}
                      maxLength={1200}
                    />
                    <Button
                      type="button"
                      className="h-10 w-full rounded-full bg-[#012360] hover:bg-[#0d357d]"
                      disabled={
                        appeal.isPending || appealMessage.trim().length < 12
                      }
                      onClick={() => appeal.mutate()}
                    >
                      {appeal.isPending ? "Sending…" : "Appeal to admin"}
                    </Button>
                  </>
                )}
              </div>
            ) : pending ? (
              <div className="rounded-[1.15rem] bg-[#f7f8fc] px-4 py-5 text-center">
                <Trophy className="mx-auto mb-2 size-6 text-[#E8A317]" />
                <p className="text-sm font-semibold text-[#012360]">
                  Results pending release
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Check the competition board later for standings.
                </p>
              </div>
            ) : (
              <>
                <div className="relative mx-auto grid size-34 place-items-center">
                  <svg
                    className="-rotate-90"
                    width="136"
                    height="136"
                    viewBox="0 0 136 136"
                    aria-hidden
                  >
                    <circle
                      cx="68"
                      cy="68"
                      r="54"
                      fill="none"
                      stroke="#e8eef8"
                      strokeWidth="10"
                    />
                    <circle
                      cx="68"
                      cy="68"
                      r="54"
                      fill="none"
                      stroke={percent >= 60 ? "#E8A317" : "#012360"}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ring}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <strong className="text-[1.65rem] font-extrabold tabular-nums tracking-tight text-[#012360]">
                      {percent}%
                    </strong>
                    <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-slate-400">
                      score
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-[1.1rem] bg-[#f7f8fc] px-3.5 py-3 text-center">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-slate-400">
                      Marks
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[#012360]">
                      {score}
                      <span className="text-sm font-semibold text-slate-400">
                        {" "}
                        / {total}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-[1.1rem] bg-[#f7f8fc] px-3.5 py-3 text-center">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-slate-400">
                      Outcome
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#012360]">
                      {percent >= 60 ? "On track" : "Keep going"}
                    </p>
                  </div>
                </div>
              </>
            )}

            <Button
              asChild
              className="h-12 w-full rounded-full bg-[#012360] text-sm font-bold hover:bg-[#0d357d]"
            >
              <Link to={`/app/quizzes/${id}`}>
                Back to competition
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!briefingAccepted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-xl overflow-hidden rounded-[1.75rem] border border-red-200 bg-white shadow-[0_30px_80px_-24px_rgba(220,38,38,0.35)]">
          <div className="flex items-center gap-3 border-b border-red-100 bg-red-50 px-5 py-4">
            <span className="grid size-11 place-items-center rounded-2xl bg-red-500 text-white shadow-lg shadow-red-900/20">
              <ShieldAlert className="size-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">
                Mandatory proctoring notice
              </p>
              <h1 className="text-xl font-bold tracking-tight text-[#012360]">
                Read before you begin
              </h1>
            </div>
          </div>
          <div className="space-y-4 px-5 py-5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-[0.95rem] font-semibold leading-relaxed text-amber-950">
              <div className="mb-2 inline-flex items-center gap-2 text-amber-700">
                <AlertTriangle className="size-4 shrink-0" />
                Impossible to ignore
              </div>
              <p>
                Proctored attempt: webcam required, leaving the page, copying,
                screenshots or looking away can disqualify you immediately.
              </p>
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>• Keep your face centered in the webcam the whole time.</li>
              <li>• Stay in fullscreen. Do not switch tabs or apps.</li>
              <li>• Copying, screenshots, and right-click are blocked and logged.</li>
              <li>• The server timer starts after you confirm below.</li>
            </ul>
            <Button
              className="h-12 w-full rounded-full bg-red-500 text-base font-bold text-white hover:bg-red-400"
              onClick={() => {
                setBriefingAccepted(true);
                void enterFullscreen();
              }}
            >
              I understand — start proctored attempt
            </Button>
            <Button asChild variant="ghost" className="w-full text-slate-500">
              <Link to={`/app/quizzes/${id}`}>Cancel and go back</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const clockMs = remainingMs ?? 0;

  return (
    <div
      className="quiz-proctor fixed inset-0 z-50 flex flex-col overflow-hidden bg-white text-[#012360] select-none"
      onCopy={(event) => event.preventDefault()}
      onCut={(event) => event.preventDefault()}
      onPaste={(event) => event.preventDefault()}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="h-10 shrink-0 border-b border-red-200 bg-red-50 px-4 text-center text-sm font-semibold leading-10 text-red-800">
        Proctored attempt: webcam required — leaving, copying, or looking away
        can disqualify you.
      </div>

      <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Proctored online qualifier
          </p>
          <p className="truncate font-semibold tabular-nums">
            Question {index + 1} of {questions.length}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            className={cn(
              "min-w-19 rounded-xl px-3 py-1.5 text-center font-mono text-lg font-bold tabular-nums",
              clockMs < 60_000
                ? "bg-red-50 text-red-700"
                : "bg-slate-100 text-[#012360]",
            )}
          >
            {formatMs(clockMs)}
          </div>
          <Button
            size="sm"
            variant="outline"
            className="hidden sm:inline-flex"
            onClick={() => void enterFullscreen()}
          >
            Fullscreen
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={submit.isPending}
            onClick={() => setConfirmSubmitOpen(true)}
          >
            Submit
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_220px]">
        <main className="min-h-0 overflow-y-auto overscroll-contain bg-slate-50 p-4 md:p-6 contain-layout">
          <div
            className={cn(
              "mb-4 overflow-hidden transition-[max-height,opacity] duration-200",
              webcamError ? "max-h-24 opacity-100" : "max-h-0 opacity-0",
            )}
            aria-hidden={!webcamError}
          >
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {webcamError || "\u00a0"}
            </div>
          </div>
          {current && (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                  {current.marks} mark(s)
                </p>
                <h2 className="mt-1 text-xl font-semibold leading-snug text-[#012360]">
                  {current.prompt}
                </h2>
                {current.imageUrl && (
                  <img
                    src={current.imageUrl}
                    alt=""
                    className="mt-4 max-h-64 rounded-xl object-contain"
                    draggable={false}
                  />
                )}
              </div>
              <div className="grid gap-2">
                {current.options.map((option) => {
                  const selected = answers[current._id] === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={cn(
                        "box-border min-h-13 rounded-2xl border border-transparent bg-white px-4 py-3 text-left outline outline-1 -outline-offset-1 transition-[background-color,outline-color,color] duration-150",
                        selected
                          ? "bg-[#012360]/6 text-[#012360] outline-[#012360]"
                          : "text-slate-800 outline-slate-200 hover:bg-slate-50 hover:outline-slate-300",
                      )}
                      onClick={() => {
                        if (answers[current._id] === option.key) return;
                        setAnswers((prev) => ({
                          ...prev,
                          [current._id]: option.key,
                        }));
                        save.mutate({
                          questionId: current._id,
                          selectedKey: option.key,
                        });
                      }}
                    >
                      <span className="mr-2 inline-block w-5 font-mono text-slate-400">
                        {option.key}.
                      </span>
                      {option.text}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between gap-2 pt-2">
                <Button
                  variant="outline"
                  disabled={index === 0}
                  onClick={() => setIndex((value) => Math.max(0, value - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={index >= questions.length - 1}
                  onClick={() =>
                    setIndex((value) =>
                      Math.min(questions.length - 1, value + 1),
                    )
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </main>

        <aside className="flex min-h-0 flex-col overflow-y-auto overscroll-contain border-t border-slate-200 bg-white p-3 lg:border-l lg:border-t-0">
          <div className="mb-3 aspect-video shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <video
              ref={videoRef}
              muted
              playsInline
              autoPlay
              className="h-full w-full object-cover scale-x-[-1]"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
          <p className="mb-3 h-4 text-xs text-slate-500">
            Face:{" "}
            <span className="inline-block min-w-22 font-semibold text-[#012360]">
              {faceStatus === "ok"
                ? "detected"
                : faceStatus === "unknown"
                  ? "checking…"
                  : faceStatus.replaceAll("_", " ")}
            </span>
          </p>
          <p className="mb-2 text-xs text-slate-500 tabular-nums">
            Answered {answeredCount}/{questions.length}
          </p>
          <div className="grid grid-cols-5 gap-1">
            {questions.map((question, questionIndex) => (
              <button
                key={question._id}
                type="button"
                className={cn(
                  "rounded-md py-1 text-xs font-semibold tabular-nums",
                  index === questionIndex
                    ? "bg-[#012360] text-white"
                    : answers[question._id]
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600",
                )}
                onClick={() => setIndex(questionIndex)}
              >
                {questionIndex + 1}
              </button>
            ))}
          </div>
          <Button
            className="mt-4 w-full"
            variant="outline"
            onClick={() => navigate(`/app/quizzes/${id}`)}
          >
            Abort (may disqualify)
          </Button>
        </aside>
      </div>

      {/* In-shell confirm — avoids portal/fullscreen focus fights that blocked submit */}
      {confirmSubmitOpen && (
        <div
          className="absolute inset-0 z-70 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-submit-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]">
            <h2
              id="quiz-submit-title"
              className="text-lg font-bold tracking-tight text-[#012360]"
            >
              Submit your attempt?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You have answered{" "}
              <strong className="tabular-nums text-[#012360]">
                {answeredCount}
              </strong>{" "}
              of{" "}
              <strong className="tabular-nums text-[#012360]">
                {questions.length}
              </strong>{" "}
              questions. You cannot change answers after submitting.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setConfirmSubmitOpen(false)}
                disabled={submit.isPending}
              >
                Keep answering
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="rounded-full"
                disabled={submit.isPending}
                onClick={() => submit.mutate()}
              >
                {submit.isPending ? "Submitting…" : "Yes, submit now"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
