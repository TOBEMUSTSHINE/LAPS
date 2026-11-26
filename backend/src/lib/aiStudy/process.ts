import AiStudyMaterial from "../../models/aiStudyMaterial";
import AiDocumentPage from "../../models/aiDocumentPage";
import AiTopicLesson from "../../models/aiTopicLesson";
import { extractMaterialContent } from "./extract";
import { analyseTopicsFromContent } from "./analyse";
import { enqueueEnrichTopics } from "./enqueue";

async function setStep(
  materialId: string,
  status: string,
  processingStep: string,
  extra: Record<string, unknown> = {},
) {
  await AiStudyMaterial.findByIdAndUpdate(materialId, {
    status,
    processingStep,
    ...extra,
  });
}

/**
 * Extract → outline topics → enqueue per-topic lesson enrichment.
 * Material moves to awaiting_review after enrichment jobs finish.
 */
export async function processAiStudyMaterial(materialId: string) {
  const doc = await AiStudyMaterial.findById(materialId);
  if (!doc) {
    console.error("AI study material not found:", materialId);
    return;
  }

  if (!process.env.GROQ_API_KEY?.trim()) {
    await AiStudyMaterial.findByIdAndUpdate(materialId, {
      status: "failed",
      processingStep: "failed",
      error: "GROQ_API_KEY is not configured",
      lastProcessedAt: new Date(),
    });
    return;
  }

  try {
    await setStep(materialId, "extracting", "extracting", { error: "" });

    const extraction = await extractMaterialContent({
      title: doc.title,
      sourceText: doc.sourceText,
      fileUrl: doc.fileUrl,
      mimeType: doc.mimeType,
    });

    if (extraction.pages.length === 0 && !extraction.combinedText) {
      throw new Error(
        extraction.meta.warnings?.[0] ||
          "No extractable content found in material",
      );
    }

    await AiDocumentPage.deleteMany({ material: materialId });
    await AiTopicLesson.deleteMany({ material: materialId });

    if (extraction.pages.length > 0) {
      await AiDocumentPage.insertMany(
        extraction.pages.map((page) => ({
          material: materialId,
          pageNumber: page.pageNumber,
          text: page.text,
          headings: page.headings,
          charCount: page.text.length,
        })),
      );
    }

    await AiStudyMaterial.findByIdAndUpdate(materialId, {
      status: "analysing",
      processingStep: "analysing",
      extraction: extraction.meta,
      error: "",
    });

    const topics = await analyseTopicsFromContent({
      title: doc.title,
      subject: doc.subject,
      academicLevel: doc.academicLevel,
      description: doc.description,
      combinedText: extraction.combinedText,
    });

    await AiStudyMaterial.findByIdAndUpdate(materialId, {
      topics,
      status: "indexing",
      processingStep: "enriching_lessons",
      error: "",
      publishedAt: null,
      reviewedBy: null,
      reviewedAt: null,
    });

    const topicIds = topics
      .map((topic) => topic.id)
      .filter((id): id is string => Boolean(id));

    if (topicIds.length === 0) {
      throw new Error("No topics available for lesson enrichment");
    }

    // Seed lesson shells with titles before queue picks them up.
    await AiTopicLesson.insertMany(
      topics.map((topic) => ({
        material: materialId,
        topicId: topic.id,
        topicTitle: topic.title,
        status: "pending",
        sourcePages: topic.sourcePages || [],
      })),
      { ordered: false },
    ).catch(() => undefined);

    await enqueueEnrichTopics(materialId, topicIds);
  } catch (error) {
    const { friendlyGroqError } = await import("./budget");
    const message = friendlyGroqError(error);
    console.error("processAiStudyMaterial error:", message);
    await AiStudyMaterial.findByIdAndUpdate(materialId, {
      status: "failed",
      processingStep: "failed",
      error: message,
      lastProcessedAt: new Date(),
    });
    throw error;
  }
}
