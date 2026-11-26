import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Brain, Trophy } from "lucide-react";
import {
  getAiStudyQueue,
  listCompetitions,
  listQuizzes,
  listResources,
} from "@/lib/api";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { roleLabel } from "@/lib/roles";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function AcademicOfficerHome({
  firstName,
  role,
}: {
  firstName: string;
  role?: string | null;
}) {
  const resources = useQuery({
    queryKey: ["resources", "officer-home"],
    queryFn: () => listResources(),
  });
  const queue = useQuery({
    queryKey: ["ai-study-queue", "officer-home"],
    queryFn: getAiStudyQueue,
  });
  const quizzes = useQuery({
    queryKey: ["quizzes", "officer-home"],
    queryFn: listQuizzes,
  });
  const competitions = useQuery({
    queryKey: ["competitions", "officer-home"],
    queryFn: () => listCompetitions(),
  });

  const resourceCount = resources.data?.length ?? 0;
  const processing = queue.data?.totals.processing ?? 0;
  const awaiting = queue.data?.totals.awaiting_review ?? 0;
  const quizRows = quizzes.data ?? [];
  const liveQuizzes = quizRows.filter((q) => q.published);
  const draftQuizzes = quizRows.filter((q) => !q.published);
  const comps = competitions.data ?? [];

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`${roleLabel(role)} · Learning packs, AI Study, and competitions.`}
        action={
          <Link
            to="/laps-ai-study"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Brain className="size-3.5 sm:size-4" />
            AI study desk
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={BookOpen}
          label="Resources"
          value={resourceCount}
          hint="Learning library"
          delay={40}
          to="/laps-resources"
        />
        <KpiCard
          icon={Brain}
          label="AI queue"
          value={processing + awaiting}
          hint={`${awaiting} awaiting review`}
          tone={processing + awaiting ? "down" : "up"}
          delay={80}
          to="/laps-ai-study"
        />
        <KpiCard
          icon={Trophy}
          label="Live quizzes"
          value={liveQuizzes.length}
          hint={`${draftQuizzes.length} drafts`}
          delay={120}
          to="/laps-quizzes"
        />
        <KpiCard
          icon={Trophy}
          label="Competitions"
          value={comps.length}
          hint="Active programmes"
          delay={160}
          to="/laps-quizzes"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-5" delay={100} to="/laps-ai-study">
          <h2 className="text-base font-semibold">AI Study desk</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Enrich packs and clear processing blockers.
          </p>
          <div className="mt-5 rounded-2xl bg-muted/70 px-3 py-4 dark:bg-white/5">
            <p className="text-3xl font-semibold tabular-nums">
              {processing + awaiting}
            </p>
            <p className="text-sm text-muted-foreground">
              Processing + awaiting review
            </p>
          </div>
          <Link
            to="/laps-ai-study"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            Open AI study
            <ArrowRight className="size-4" />
          </Link>
        </DashCard>

        <DashCard className="lg:col-span-4" delay={140} to="/laps-quizzes">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Quiz board</h2>
            <span className="text-xs font-semibold text-primary">Manage</span>
          </div>
          <div className="space-y-2.5">
            {quizRows.slice(0, 5).map((quiz) => (
              <div
                key={quiz._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <p className="truncate text-sm font-medium">{quiz.title}</p>
                <StatusPill tone={quiz.published ? "up" : "neutral"}>
                  {quiz.published ? "published" : "draft"}
                </StatusPill>
              </div>
            ))}
            {quizRows.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No quizzes yet — create the first competition.
              </p>
            ) : null}
          </div>
        </DashCard>

        <DashCard className="flex flex-col lg:col-span-3" delay={180}>
          <h2 className="text-base font-semibold">Quick actions</h2>
          <div className="mt-auto space-y-2 pt-5">
            <Link
              to="/laps-resources"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/5 bg-background px-4 py-3 text-sm font-medium dark:border-white/10"
            >
              Upload resource
            </Link>
            <Link
              to="/laps-quizzes"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/5 bg-background px-4 py-3 text-sm font-medium dark:border-white/10"
            >
              Create quiz
            </Link>
            <Link
              to="/app/ai-study"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
            >
              Study as student
            </Link>
          </div>
        </DashCard>
      </div>
    </DashPage>
  );
}
