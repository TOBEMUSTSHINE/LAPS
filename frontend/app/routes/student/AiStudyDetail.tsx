import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  getAiStudy,
  getStudyProgress,
  listAiTopicLessons,
  saveStudyProgress,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashCard, DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Study pack · LAPS" }];
}

export default function AiStudyDetail() {
  const { id = "" } = useParams();
  const client = useQueryClient();
  const material = useQuery({
    queryKey: ["ai-study", id],
    queryFn: () => getAiStudy(id),
    enabled: Boolean(id),
  });
  const lessons = useQuery({
    queryKey: ["ai-study-lessons", id],
    queryFn: () => listAiTopicLessons(id),
    enabled: Boolean(id) && material.isSuccess,
  });
  const progress = useQuery({
    queryKey: ["ai-progress", id],
    queryFn: () => getStudyProgress(id),
    enabled: Boolean(id) && material.isSuccess,
  });
  const save = useMutation({
    mutationFn: (completedTopics: string[]) =>
      saveStudyProgress(id, {
        completedTopics,
        lastTopic: completedTopics.at(-1),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["ai-progress", id] }),
    onError: (error) => toast.error(queryError(error)),
  });

  if (material.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading study pack…</p>;
  }
  if (material.isError) {
    return <p className="text-sm text-destructive">{queryError(material.error)}</p>;
  }
  const pack = material.data!;
  const done = new Set(progress.data?.completedTopics ?? []);
  const lessonByTopic = new Map(
    (lessons.data ?? []).map((lesson) => [lesson.topicId, lesson]),
  );

  function toggle(title: string) {
    const next = new Set(done);
    if (next.has(title)) next.delete(title);
    else next.add(title);
    save.mutate([...next]);
  }

  return (
    <DashPage>
      <Link to="/app/ai-study" className="text-sm font-medium text-primary">
        All packs
      </Link>
      <DashCard>
        <h1 className="text-2xl font-semibold tracking-tight">{pack.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {progress.data?.percent ?? 0}% complete
          {pack.subject ? ` · ${pack.subject}` : ""}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Open any topic for a full learning interface — overview, subtopics,
          explanations, exam practice, and a knowledge check.
        </p>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {pack.fileUrl ? (
            <a
              className="font-medium text-primary"
              href={pack.fileUrl}
              target="_blank"
              rel="noreferrer"
            >
              Source file
            </a>
          ) : null}
          <Link
            to={`/app/ai-study/${id}/pages`}
            className="font-medium text-primary"
          >
            Browse extracted pages
          </Link>
        </div>
      </DashCard>

      <div className="space-y-3">
        {pack.topics.map((topic) => {
          const topicId = topic.id;
          const lesson = topicId ? lessonByTopic.get(topicId) : undefined;
          const ready = lesson?.status === "ready";
          return (
            <DashCard key={topic.id || topic.title} className="p-0">
              <div className="flex items-start gap-3 p-4">
                <Checkbox
                  className="mt-1"
                  checked={done.has(topic.title)}
                  onCheckedChange={() => toggle(topic.title)}
                  disabled={save.isPending}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {topicId ? (
                      <Link
                        to={`/app/ai-study/${id}/topics/${topicId}`}
                        className="text-base font-semibold text-foreground hover:text-primary"
                      >
                        {topic.title}
                      </Link>
                    ) : (
                      <h2 className="text-base font-semibold">{topic.title}</h2>
                    )}
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                        ready
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {ready ? "Lesson ready" : lesson?.status || "Outline"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {topic.summary}
                  </p>
                  {topic.sourcePages?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {topic.sourcePages.map((pageNumber) => (
                        <Link
                          key={`${topicId}-page-${pageNumber}`}
                          to={`/app/ai-study/${id}/pages?topic=${encodeURIComponent(topicId || "")}&page=${pageNumber}`}
                          className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-[#012360]/10"
                          onClick={(event) => event.stopPropagation()}
                        >
                          Page {pageNumber}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              {topicId ? (
                <Link
                  to={`/app/ai-study/${id}/topics/${topicId}`}
                  className="flex items-center justify-between border-t px-4 py-3 text-sm font-semibold text-primary hover:bg-muted/40"
                >
                  {ready
                    ? "Open topic learning interface"
                    : "Open topic (lesson still preparing)"}
                  <ChevronRight className="size-4" />
                </Link>
              ) : (
                <div className="border-t px-4 py-3 text-xs text-muted-foreground">
                  {lesson?.status === "failed"
                    ? "Lesson generation failed for this topic."
                    : "Full lesson content is still being prepared or is unavailable."}
                </div>
              )}
            </DashCard>
          );
        })}
        {pack.topics.length === 0 && (
          <DashCard>
            <p className="py-4 text-center text-sm text-muted-foreground">
              Topics are still being prepared.
            </p>
          </DashCard>
        )}
      </div>
    </DashPage>
  );
}
