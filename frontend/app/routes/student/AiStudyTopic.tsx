import { useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import TopicLearningView from "@/components/ai-study/TopicLearningView";
import { getAiTopicLesson, getStudyProgress, saveStudyProgress } from "@/lib/api";
import { queryError } from "@/components/laps/format";

export function meta() {
  return [{ title: "Topic lesson · LAPS" }];
}

export default function AiStudyTopic() {
  const { id = "", topicId = "" } = useParams();
  const client = useQueryClient();

  const payload = useQuery({
    queryKey: ["ai-topic-lesson", id, topicId],
    queryFn: () => getAiTopicLesson(id, topicId),
    enabled: Boolean(id && topicId),
  });
  const progress = useQuery({
    queryKey: ["ai-progress", id],
    queryFn: () => getStudyProgress(id),
    enabled: Boolean(id) && payload.isSuccess,
  });
  const markDone = useMutation({
    mutationFn: async () => {
      const title = payload.data?.lesson.topicTitle || topicId;
      const current = new Set(progress.data?.completedTopics ?? []);
      current.add(title);
      return saveStudyProgress(id, {
        completedTopics: [...current],
        lastTopic: title,
      });
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["ai-progress", id] });
      toast.success("Topic marked complete");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  if (payload.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading topic lesson…</p>;
  }
  if (payload.isError || !payload.data) {
    return (
      <p className="text-sm text-destructive">
        {payload.error ? queryError(payload.error) : "Lesson unavailable"}
      </p>
    );
  }

  return (
    <TopicLearningView
      payload={payload.data}
      basePath="/app/ai-study"
      showMarkComplete
      markPending={markDone.isPending}
      onMarkComplete={() => markDone.mutate()}
    />
  );
}
