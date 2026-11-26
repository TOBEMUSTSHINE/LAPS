import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import TopicLearningView from "@/components/ai-study/TopicLearningView";
import { getAiTopicLesson } from "@/lib/api";
import { queryError } from "@/components/laps/format";

export function meta() {
  return [{ title: "Topic lesson review · LAPS" }];
}

export default function AdminAiStudyTopic() {
  const { id = "", topicId = "" } = useParams();
  const payload = useQuery({
    queryKey: ["ai-topic-lesson", "admin", id, topicId],
    queryFn: () => getAiTopicLesson(id, topicId),
    enabled: Boolean(id && topicId),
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
      basePath="/laps-ai-study"
      packHref="/laps-ai-study"
      showMarkComplete={false}
    />
  );
}
