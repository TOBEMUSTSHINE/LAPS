import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  competitionLeaderboard,
  getLiveCurrentQuestion,
  getLiveSession,
  joinLiveLobby,
  submitLiveAnswer,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage, PageHeader, StatusPill } from "@/components/dashboard/shell";
import { socket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import type { QuizLiveSession, QuizPublicQuestion } from "@/types";

export function meta() {
  return [{ title: "Live competition · LAPS" }];
}

export default function QuizLive() {
  const { id = "" } = useParams();
  const client = useQueryClient();
  const [session, setSession] = useState<QuizLiveSession | null>(null);
  const [question, setQuestion] = useState<QuizPublicQuestion | null>(null);
  const [myAnswer, setMyAnswer] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState(0);

  const join = useQuery({
    queryKey: ["quiz-live-join", id],
    queryFn: () => joinLiveLobby(id),
    enabled: Boolean(id),
  });

  const leaderboard = useQuery({
    queryKey: ["quiz-leaderboard-live", id],
    queryFn: () => competitionLeaderboard(id),
    enabled: Boolean(id),
    refetchInterval: 4000,
  });

  useEffect(() => {
    if (join.data?.session) setSession(join.data.session);
  }, [join.data]);

  const refreshCurrent = async (sessionId: string) => {
    const payload = await getLiveCurrentQuestion(sessionId);
    setSession(payload.session);
    setQuestion(payload.question);
    setMyAnswer(payload.myAnswer?.selectedKey ?? null);
    setRemainingMs(payload.session.remainingMs || 0);
  };

  useEffect(() => {
    if (!id) return;
    if (!socket.connected) socket.connect();
    socket.emit("quiz:join_competition", { competitionId: id });

    const onAny = async () => {
      try {
        const live = await getLiveSession(id);
        setSession(live);
        await refreshCurrent(live._id);
        void client.invalidateQueries({ queryKey: ["quiz-leaderboard-live", id] });
      } catch {
        /* lobby may exist without session yet */
      }
    };

    socket.on("competition:started", onAny);
    socket.on("question:published", onAny);
    socket.on("question:answering_open", onAny);
    socket.on("question:closed", onAny);
    socket.on("answer:revealed", onAny);
    socket.on("leaderboard:updated", () => {
      void client.invalidateQueries({ queryKey: ["quiz-leaderboard-live", id] });
    });
    socket.on("competition:ended", onAny);

    void onAny();

    return () => {
      socket.emit("quiz:leave_competition", id);
      socket.off("competition:started", onAny);
      socket.off("question:published", onAny);
      socket.off("question:answering_open", onAny);
      socket.off("question:closed", onAny);
      socket.off("answer:revealed", onAny);
      socket.off("competition:ended", onAny);
    };
  }, [client, id]);

  useEffect(() => {
    if (!session?.answeringOpen) return;
    const timer = window.setInterval(() => {
      setRemainingMs((value) => Math.max(0, value - 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session?.answeringOpen, session?.answeringEndsAt]);

  const answer = useMutation({
    mutationFn: (selectedKey: string) => {
      if (!session) throw new Error("No session");
      return submitLiveAnswer(session._id, selectedKey);
    },
    onSuccess: (_data, selectedKey) => {
      setMyAnswer(selectedKey);
      toast.success("Answer locked in");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <DashPage>
      <PageHeader
        title="Live competition lobby"
        subtitle="Wait for the moderator to publish questions. Answers close on the server clock."
      />

      {join.isError && (
        <p className="text-sm text-destructive">{queryError(join.error)}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <StatusPill>
          {session?.status?.replaceAll("_", " ") || "waiting for session"}
        </StatusPill>
        {join.data?.participant && (
          <StatusPill tone="success">
            Joined as {join.data.participant.displayName}
          </StatusPill>
        )}
        <Button asChild size="sm" variant="outline">
          <Link to={`/app/quizzes/${id}`}>Competition details</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <DashCard className="space-y-4">
          {!question && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Lobby open. The next question will appear here when the moderator
              publishes it.
            </p>
          )}
          {question && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{question.prompt}</h2>
                {session?.answeringOpen && (
                  <span className="rounded-lg bg-primary/10 px-2 py-1 font-mono text-sm font-semibold text-primary">
                    {Math.ceil(remainingMs / 1000)}s
                  </span>
                )}
              </div>
              {question.imageUrl && (
                <img
                  src={question.imageUrl}
                  alt=""
                  className="max-h-56 rounded-xl object-contain"
                />
              )}
              <div className="grid gap-2">
                {question.options.map((option) => {
                  const selected = myAnswer === option.key;
                  const revealed = Boolean(question.correctOptionKey);
                  const correct = question.correctOptionKey === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      disabled={
                        !session?.answeringOpen ||
                        Boolean(myAnswer) ||
                        answer.isPending
                      }
                      className={cn(
                        "rounded-2xl border px-4 py-3 text-left text-sm transition",
                        selected && "border-primary bg-primary/10",
                        revealed && correct && "border-emerald-500 bg-emerald-50",
                        revealed &&
                          selected &&
                          !correct &&
                          "border-red-400 bg-red-50",
                      )}
                      onClick={() => answer.mutate(option.key)}
                    >
                      <span className="mr-2 font-mono text-muted-foreground">
                        {option.key}.
                      </span>
                      {option.text}
                    </button>
                  );
                })}
              </div>
              {question.explanation && question.correctOptionKey && (
                <p className="text-sm text-muted-foreground">
                  {question.explanation}
                </p>
              )}
              {myAnswer && !session?.answeringOpen && !question.correctOptionKey && (
                <p className="text-sm text-muted-foreground">
                  Answer submitted. Waiting for reveal…
                </p>
              )}
            </>
          )}
        </DashCard>

        <DashCard>
          <h3 className="mb-3 font-semibold">Live standings</h3>
          <div className="space-y-1">
            {(leaderboard.data?.entries ?? []).slice(0, 20).map((entry) => (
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
          </div>
        </DashCard>
      </div>
    </DashPage>
  );
}
