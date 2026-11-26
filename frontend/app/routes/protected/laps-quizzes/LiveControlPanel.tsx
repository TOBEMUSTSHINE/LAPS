import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  competitionLeaderboard,
  createLiveSession,
  getLiveSession,
  liveSessionAction,
  listCompetitions,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { socket } from "@/lib/socket";
import type { QuizCompetition, QuizLiveSession } from "@/types";

export default function LiveControlPanel({
  initialCompetitionId,
  initialStageId,
}: {
  initialCompetitionId?: string;
  initialStageId?: string;
}) {
  const client = useQueryClient();
  const competitions = useQuery({
    queryKey: ["quiz-competitions"],
    queryFn: () => listCompetitions(),
  });
  const [competitionId, setCompetitionId] = useState(initialCompetitionId || "");
  const [stageId, setStageId] = useState(initialStageId || "");
  const [session, setSession] = useState<QuizLiveSession | null>(null);
  const [duration, setDuration] = useState(30);

  useEffect(() => {
    if (initialCompetitionId) setCompetitionId(initialCompetitionId);
    if (initialStageId) setStageId(initialStageId);
  }, [initialCompetitionId, initialStageId]);

  const competition = (competitions.data ?? []).find(
    (row) => row._id === competitionId,
  ) as QuizCompetition | undefined;
  const liveStages = (competition?.stages || []).filter(
    (stage) => stage.type === "live",
  );

  const existing = useQuery({
    queryKey: ["live-session", competitionId, stageId],
    queryFn: () => getLiveSession(competitionId, stageId),
    enabled: Boolean(competitionId && stageId),
    retry: false,
  });

  useEffect(() => {
    if (existing.data) setSession(existing.data);
  }, [existing.data]);

  const leaderboard = useQuery({
    queryKey: ["quiz-leaderboard", competitionId, stageId],
    queryFn: () => competitionLeaderboard(competitionId, stageId),
    enabled: Boolean(competitionId),
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (!competitionId) return;
    if (!socket.connected) socket.connect();
    socket.emit("quiz:join_competition", { competitionId });
    const refresh = () => {
      void client.invalidateQueries({
        queryKey: ["live-session", competitionId, stageId],
      });
      void client.invalidateQueries({
        queryKey: ["quiz-leaderboard", competitionId, stageId],
      });
    };
    socket.on("competition:started", refresh);
    socket.on("question:published", refresh);
    socket.on("question:answering_open", refresh);
    socket.on("question:closed", refresh);
    socket.on("answer:revealed", refresh);
    socket.on("leaderboard:updated", refresh);
    socket.on("competition:ended", refresh);
    return () => {
      socket.emit("quiz:leave_competition", competitionId);
      socket.off("competition:started", refresh);
      socket.off("question:published", refresh);
      socket.off("question:answering_open", refresh);
      socket.off("question:closed", refresh);
      socket.off("answer:revealed", refresh);
      socket.off("leaderboard:updated", refresh);
      socket.off("competition:ended", refresh);
    };
  }, [client, competitionId, stageId]);

  const prepare = useMutation({
    mutationFn: () => createLiveSession(competitionId, stageId),
    onSuccess: (data) => {
      setSession(data);
      toast.success(`Live session ready · display ${data.displayCode}`);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const run = useMutation({
    mutationFn: (action: Parameters<typeof liveSessionAction>[1]) => {
      if (!session) throw new Error("No session");
      const body =
        action === "open-answering"
          ? { durationSec: duration }
          : action === "publish"
            ? {}
            : {};
      return liveSessionAction(session._id, action, body);
    },
    onSuccess: (payload: any) => {
      if (payload?.session) setSession(payload.session as QuizLiveSession);
      void client.invalidateQueries({
        queryKey: ["quiz-leaderboard", competitionId, stageId],
      });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border bg-white p-4 md:grid-cols-3">
        <select
          className="h-9 rounded-md border px-2 text-sm"
          value={competitionId}
          onChange={(event) => {
            setCompetitionId(event.target.value);
            setStageId("");
            setSession(null);
          }}
        >
          <option value="">Select competition</option>
          {(competitions.data ?? []).map((row) => (
            <option key={row._id} value={row._id}>
              {row.title}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-md border px-2 text-sm"
          value={stageId}
          onChange={(event) => setStageId(event.target.value)}
          disabled={!competitionId}
        >
          <option value="">Select live stage</option>
          {liveStages.map((stage) => (
            <option key={stage._id} value={stage._id}>
              {stage.name}
            </option>
          ))}
        </select>
        <Button
          disabled={!competitionId || !stageId || prepare.isPending}
          onClick={() => prepare.mutate()}
        >
          Prepare / load session
        </Button>
      </div>

      {session && (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3 rounded-2xl border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Session status</p>
                <p className="text-xl font-semibold capitalize">
                  {session.status.replaceAll("_", " ")}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900 px-4 py-2 text-center text-white">
                <p className="text-[10px] uppercase tracking-wide opacity-70">
                  Audience display code
                </p>
                <p className="font-mono text-2xl font-bold tracking-[0.3em]">
                  {session.displayCode}
                </p>
                <a
                  className="text-xs underline opacity-80"
                  href={`/quiz-display/${session.displayCode}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open display
                </a>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Question {Math.max(session.currentIndex + 1, 0)} /{" "}
              {session.questionCount} · answers this round:{" "}
              {session.answerCount ?? 0}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => run.mutate("start")}>Start</Button>
              <Button variant="outline" onClick={() => run.mutate("publish")}>
                Next question
              </Button>
              <div className="flex items-center gap-2">
                <Input
                  className="w-20"
                  type="number"
                  value={duration}
                  onChange={(event) => setDuration(Number(event.target.value) || 30)}
                />
                <Button variant="outline" onClick={() => run.mutate("open-answering")}>
                  Open answering
                </Button>
              </div>
              <Button variant="outline" onClick={() => run.mutate("close-answering")}>
                Close answering
              </Button>
              <Button variant="outline" onClick={() => run.mutate("reveal")}>
                Reveal answer
              </Button>
              <Button variant="secondary" onClick={() => run.mutate("pause")}>
                Pause
              </Button>
              <Button variant="destructive" onClick={() => run.mutate("end")}>
                End
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-4">
            <h3 className="mb-2 font-semibold">Live leaderboard</h3>
            <div className="space-y-1">
              {(leaderboard.data?.entries ?? []).slice(0, 15).map((entry) => (
                <div
                  key={entry.userId}
                  className="flex items-center justify-between rounded-lg border px-2 py-1.5 text-sm"
                >
                  <span>
                    #{entry.rank} {entry.displayName}
                  </span>
                  <span className="font-semibold">{entry.score}</span>
                </div>
              ))}
              {(leaderboard.data?.entries ?? []).length === 0 && (
                <p className="text-sm text-muted-foreground">No scores yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
