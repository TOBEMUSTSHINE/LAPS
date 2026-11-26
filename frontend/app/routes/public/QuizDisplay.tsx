import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getQuizDisplay } from "@/lib/api";
import { socket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import type { QuizLeaderboardEntry, QuizPublicQuestion } from "@/types";

export function meta() {
  return [{ title: "Competition display · LCAPS" }];
}

export default function QuizDisplay() {
  const { code = "" } = useParams();
  const [question, setQuestion] = useState<QuizPublicQuestion | null>(null);
  const [correctKey, setCorrectKey] = useState<string | undefined>();
  const [leaderboard, setLeaderboard] = useState<QuizLeaderboardEntry[]>([]);
  const [status, setStatus] = useState("lobby");
  const [remainingMs, setRemainingMs] = useState(0);
  const [title, setTitle] = useState("LCAPS Live Competition");

  const display = useQuery({
    queryKey: ["quiz-display", code],
    queryFn: () => getQuizDisplay(code),
    enabled: Boolean(code),
    refetchInterval: 8000,
  });

  useEffect(() => {
    if (!display.data) return;
    setTitle(display.data.competition?.title || "LCAPS Live Competition");
    setQuestion(display.data.question);
    setCorrectKey(display.data.correctOptionKey);
    setLeaderboard(display.data.leaderboard);
    setStatus(display.data.session.status);
    setRemainingMs(display.data.session.remainingMs || 0);
  }, [display.data]);

  useEffect(() => {
    if (!code) return;
    if (!socket.connected) socket.connect();
    socket.emit("quiz:join_display", code.toUpperCase());

    const apply = (payload: any) => {
      if (payload?.session?.status) setStatus(payload.session.status);
      if (payload?.session?.remainingMs != null) {
        setRemainingMs(payload.session.remainingMs);
      }
      if (payload?.question) setQuestion(payload.question);
      if (payload?.correctOptionKey) setCorrectKey(payload.correctOptionKey);
      if (payload?.leaderboard) setLeaderboard(payload.leaderboard);
      if (payload?.leaderboard === undefined && payload?.session && !payload?.question) {
        /* status-only */
      }
    };

    socket.on("competition:started", apply);
    socket.on("question:published", (payload) => {
      setCorrectKey(undefined);
      apply(payload);
    });
    socket.on("question:answering_open", apply);
    socket.on("question:closed", apply);
    socket.on("answer:revealed", apply);
    socket.on("leaderboard:updated", apply);
    socket.on("competition:ended", apply);

    return () => {
      socket.emit("quiz:leave_display", code.toUpperCase());
      socket.off("competition:started", apply);
      socket.off("question:published", apply);
      socket.off("question:answering_open", apply);
      socket.off("question:closed", apply);
      socket.off("answer:revealed", apply);
      socket.off("leaderboard:updated", apply);
      socket.off("competition:ended", apply);
    };
  }, [code]);

  useEffect(() => {
    if (status !== "question_open") return;
    const timer = window.setInterval(() => {
      setRemainingMs((value) => Math.max(0, value - 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#123a7a,#06101f_55%)] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 p-6 md:p-10">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-white/50">
              LCAPS · Live display
            </p>
            <h1 className="mt-2 text-3xl font-semibold md:text-5xl">{title}</h1>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-3 text-right">
            <p className="text-xs uppercase tracking-wide text-white/50">Status</p>
            <p className="text-xl font-semibold capitalize">
              {status.replaceAll("_", " ")}
            </p>
            {status === "question_open" && (
              <p className="font-mono text-3xl font-bold text-amber-300">
                {Math.ceil(remainingMs / 1000)}s
              </p>
            )}
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="rounded-4xl border border-white/10 bg-white/5 p-6 md:p-8">
            {!question ? (
              <div className="flex h-full min-h-80 items-center justify-center text-center text-white/60">
                Waiting for the next question…
              </div>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold leading-snug md:text-4xl">
                  {question.prompt}
                </h2>
                {question.imageUrl && (
                  <img
                    src={question.imageUrl}
                    alt=""
                    className="max-h-72 rounded-2xl object-contain"
                  />
                )}
                <div className="grid gap-3 md:grid-cols-2">
                  {question.options.map((option) => {
                    const highlight = correctKey === option.key;
                    return (
                      <div
                        key={option.key}
                        className={cn(
                          "rounded-2xl border px-4 py-4 text-lg md:text-xl",
                          highlight
                            ? "border-emerald-300 bg-emerald-400/20"
                            : "border-white/10 bg-black/20",
                        )}
                      >
                        <span className="mr-2 font-mono text-white/50">
                          {option.key}.
                        </span>
                        {option.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <aside className="rounded-4xl border border-white/10 bg-black/25 p-6">
            <h3 className="mb-4 text-sm uppercase tracking-[0.25em] text-white/50">
              Leaderboard
            </h3>
            <div className="space-y-2">
              {leaderboard.slice(0, 12).map((entry) => (
                <div
                  key={entry.userId}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
                >
                  <div>
                    <p className="font-semibold">
                      #{entry.rank} {entry.displayName}
                    </p>
                    {entry.academicLevel && (
                      <p className="text-xs text-white/50">{entry.academicLevel}</p>
                    )}
                  </div>
                  <p className="text-2xl font-bold">{entry.score}</p>
                </div>
              ))}
              {leaderboard.length === 0 && (
                <p className="text-sm text-white/50">Scores will appear here.</p>
              )}
            </div>
            <p className="mt-6 text-center font-mono text-sm tracking-[0.35em] text-white/40">
              {code.toUpperCase()}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
