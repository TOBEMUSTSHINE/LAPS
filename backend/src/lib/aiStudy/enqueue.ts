import AiProcessingJob from "../../models/aiProcessingJob";
import AiStudyMaterial from "../../models/aiStudyMaterial";
import AiTopicLesson from "../../models/aiTopicLesson";

export async function enqueueProcessMaterial(materialId: string) {
  await AiStudyMaterial.findByIdAndUpdate(materialId, {
    status: "queued",
    processingStep: "queued",
    error: "",
  });

  await AiProcessingJob.updateMany(
    {
      material: materialId,
      status: { $in: ["pending", "running"] },
    },
    {
      $set: {
        status: "failed",
        lastError: "Superseded by a newer processing request",
      },
    },
  );

  return AiProcessingJob.create({
    material: materialId,
    type: "process_material",
    status: "pending",
    attempts: 0,
    maxAttempts: 3,
    availableAt: new Date(),
    logs: [`Enqueued process_material at ${new Date().toISOString()}`],
  });
}

export async function enqueueEnrichTopics(
  materialId: string,
  topicIds: string[],
) {
  const jobs = [];
  for (const topicId of topicIds) {
    await AiTopicLesson.findOneAndUpdate(
      { material: materialId, topicId },
      {
        $setOnInsert: {
          material: materialId,
          topicId,
          topicTitle: topicId,
        },
        $set: { status: "pending", error: "" },
      },
      { upsert: true },
    );

    jobs.push(
      await AiProcessingJob.create({
        material: materialId,
        type: "enrich_topic",
        topicId,
        status: "pending",
        attempts: 0,
        maxAttempts: 3,
        availableAt: new Date(),
        logs: [
          `Enqueued enrich_topic ${topicId} at ${new Date().toISOString()}`,
        ],
      }),
    );
  }
  return jobs;
}
