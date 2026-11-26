import AiProcessingJob from "../../models/aiProcessingJob";
import AiStudyMaterial from "../../models/aiStudyMaterial";
import AiTopicLesson from "../../models/aiTopicLesson";
import { processAiStudyMaterial } from "./process";
import {
  enrichTopicLesson,
  maybeAdvanceMaterialAfterEnrichment,
} from "./enrich";

export { enqueueProcessMaterial, enqueueEnrichTopics } from "./enqueue";

const POLL_MS = 2500;
const LOCK_STALE_MS = 10 * 60 * 1000;
let workerStarted = false;

async function claimNextJob() {
  const now = new Date();

  await AiProcessingJob.updateMany(
    {
      status: "running",
      lockedAt: { $lte: new Date(now.getTime() - LOCK_STALE_MS) },
    },
    {
      $set: {
        status: "pending",
        lockedAt: null,
        availableAt: now,
      },
      $push: { logs: `Stale lock recovered at ${now.toISOString()}` },
    },
  );

  return AiProcessingJob.findOneAndUpdate(
    {
      status: "pending",
      availableAt: { $lte: now },
    },
    {
      $set: {
        status: "running",
        lockedAt: now,
      },
      $inc: { attempts: 1 },
      $push: { logs: `Claimed at ${now.toISOString()}` },
    },
    {
      sort: { availableAt: 1, createdAt: 1 },
      returnDocument: "after",
    },
  );
}

async function runOneJob() {
  const job = await claimNextJob();
  if (!job) return false;

  const materialId = String(job.material);
  try {
    if (job.type === "enrich_topic") {
      if (!job.topicId) throw new Error("enrich_topic job missing topicId");
      await enrichTopicLesson(materialId, job.topicId);
      await maybeAdvanceMaterialAfterEnrichment(materialId);
    } else {
      await processAiStudyMaterial(materialId);
    }
    job.status = "done";
    job.lockedAt = null;
    job.lastError = "";
    job.logs.push(`Completed at ${new Date().toISOString()}`);
    await job.save();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Processing job failed";
    const retryable = job.attempts < job.maxAttempts;
    job.lastError = message;
    job.lockedAt = null;
    job.logs.push(`Failed attempt ${job.attempts}: ${message}`);

    if (job.type === "enrich_topic" && job.topicId) {
      await AiTopicLesson.findOneAndUpdate(
        { material: materialId, topicId: job.topicId },
        {
          $set: {
            status: retryable ? "pending" : "failed",
            error: message,
          },
        },
      );
    }

    if (retryable) {
      const delayMs = Math.min(60_000, 5_000 * 2 ** (job.attempts - 1));
      job.status = "pending";
      job.availableAt = new Date(Date.now() + delayMs);
      job.logs.push(`Retry scheduled in ${delayMs}ms`);
      if (job.type === "process_material") {
        await AiStudyMaterial.findByIdAndUpdate(materialId, {
          $inc: { retryCount: 1 },
          $set: {
            status: "queued",
            processingStep: "queued_retry",
            error: message,
          },
        });
      }
    } else {
      job.status = "failed";
      if (job.type === "process_material") {
        await AiStudyMaterial.findByIdAndUpdate(materialId, {
          $set: {
            status: "failed",
            processingStep: "failed",
            error: message,
            lastProcessedAt: new Date(),
          },
        });
      } else {
        await maybeAdvanceMaterialAfterEnrichment(materialId);
      }
    }
    await job.save();
  }

  return true;
}

export function startAiStudyWorker() {
  if (workerStarted) return;
  workerStarted = true;

  const tick = async () => {
    try {
      // One job per tick — keeps free-tier Groq ITPM under control.
      await runOneJob();
    } catch (error) {
      console.error("AI study worker tick error:", error);
    }
  };

  void tick();
  setInterval(tick, POLL_MS).unref?.();
  console.log("AI study processing worker started");
}
