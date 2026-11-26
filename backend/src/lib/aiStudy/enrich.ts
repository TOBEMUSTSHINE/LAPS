import { randomUUID } from "crypto";
import AiDocumentPage from "../../models/aiDocumentPage";
import AiStudyMaterial from "../../models/aiStudyMaterial";
import AiTopicLesson from "../../models/aiTopicLesson";
import LearningResource from "../../models/learningResource";
import QuizQuestion from "../../models/quizQuestion";
import {
  fitTextForGroq,
  friendlyGroqError,
  isGroqTokenLimitError,
  pauseForGroqBudget,
} from "./budget";
import {
  getGroqClient,
  GROQ_TEXT_MODEL,
  requireGroqKey,
  stripJsonFence,
} from "./groqClient";

const SOURCE_CHAR_LIMIT = 10_000;

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function asNumberArray(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((item): item is number => typeof item === "number")
    : [];
}

async function sourceContextForTopic(
  materialId: string,
  sourcePages: number[] | undefined,
) {
  const filter: Record<string, unknown> = { material: materialId };
  if (sourcePages?.length) {
    filter.pageNumber = { $in: sourcePages };
  }
  const pages = await AiDocumentPage.find(filter)
    .sort({ pageNumber: 1 })
    .limit(sourcePages?.length ? sourcePages.length : 12)
    .lean();

  if (!pages.length) {
    const fallback = await AiDocumentPage.find({ material: materialId })
      .sort({ pageNumber: 1 })
      .limit(6)
      .lean();
    const joined = fallback
      .map((page) => {
        const body = (page.text || "").slice(0, 2200);
        return `--- Page ${page.pageNumber} ---\n${body}`;
      })
      .join("\n\n");
    return fitTextForGroq(joined, SOURCE_CHAR_LIMIT).text;
  }

  const joined = pages
    .map((page) => {
      const body = (page.text || "").slice(0, 2200);
      return `--- Page ${page.pageNumber} ---\n${body}`;
    })
    .join("\n\n");

  return fitTextForGroq(joined, SOURCE_CHAR_LIMIT).text;
}

async function libraryHints(subject?: string, academicLevel?: string) {
  const filter: Record<string, unknown> = { visibility: { $in: ["members", "public"] } };
  if (subject?.trim()) filter.subject = new RegExp(subject.trim(), "i");
  if (academicLevel?.trim()) filter.academicLevel = academicLevel.trim();

  const rows = await LearningResource.find(filter)
    .sort({ createdAt: -1 })
    .limit(8)
    .select("_id title subject academicLevel courseCode")
    .lean();

  return rows.map((row) => ({
    resourceId: String(row._id),
    title: row.title,
    subject: row.subject,
    academicLevel: row.academicLevel,
    courseCode: row.courseCode,
  }));
}

/** Pull verified bank items that may relate to this topic (never invent). */
async function pastQuestionHints(
  topicTitle: string,
  subject?: string,
  academicLevel?: string,
) {
  const filter: Record<string, unknown> = { archived: { $ne: true } };
  if (subject?.trim()) filter.subject = new RegExp(subject.trim(), "i");
  if (academicLevel?.trim()) filter.academicLevel = academicLevel.trim();

  const titleTokens = topicTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length >= 4)
    .slice(0, 6);

  let rows = await QuizQuestion.find(filter)
    .sort({ updatedAt: -1 })
    .limit(40)
    .select("prompt subject academicLevel difficulty tags")
    .lean();

  if (titleTokens.length) {
    const scored = rows
      .map((row) => {
        const hay = `${row.prompt} ${(row.tags || []).join(" ")}`.toLowerCase();
        const hits = titleTokens.filter((token) => hay.includes(token)).length;
        return { row, hits };
      })
      .filter((item) => item.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 8)
      .map((item) => item.row);
    if (scored.length) rows = scored;
    else rows = rows.slice(0, 0);
  } else {
    rows = [];
  }

  return rows.map((row) => ({
    prompt: String(row.prompt || "").slice(0, 280),
    subject: row.subject || "",
    academicLevel: row.academicLevel || "",
    difficulty: row.difficulty || "medium",
    tags: Array.isArray(row.tags) ? row.tags.slice(0, 6) : [],
  }));
}

/**
 * Build a full teaching lesson for one outline topic, grounded in extracted pages.
 */
export async function enrichTopicLesson(materialId: string, topicId: string) {
  requireGroqKey();

  const material = await AiStudyMaterial.findById(materialId);
  if (!material) throw new Error("Material not found");

  const topic = material.topics.find((item) => item.id === topicId);
  if (!topic) throw new Error(`Topic ${topicId} not found on material`);

  await AiTopicLesson.findOneAndUpdate(
    { material: materialId, topicId },
    {
      $set: {
        topicTitle: topic.title,
        status: "generating",
        error: "",
      },
      $setOnInsert: {
        material: materialId,
        topicId,
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  // Space calls so free-tier ITPM can recover between topic lessons.
  await pauseForGroqBudget(6_000);

  const sourceText = await sourceContextForTopic(
    materialId,
    topic.sourcePages,
  );
  const [library, pastQuestions] = await Promise.all([
    libraryHints(material.subject, material.academicLevel),
    pastQuestionHints(topic.title, material.subject, material.academicLevel),
  ]);
  const siblingTopics = material.topics
    .filter((item) => item.id && item.id !== topicId)
    .map((item) => ({ id: item.id, title: item.title }));

  const client = getGroqClient();
  const prompt = `You are an expert physiotherapy educator creating a complete Topic Learning Pack for LAPS students.
Teach the topic thoroughly. Do NOT invent page numbers, library titles, or exam trends.
Only cite pages that appear in SOURCE TEXT. If the source is thin, list gaps in sourceGaps — do not fabricate coverage.
Library suggestions may ONLY use items from LIBRARY CATALOGUE (use their resourceId). If none fit, return an empty librarySuggestions array.
relatedTopicIds may ONLY use ids from SIBLING TOPICS.
observedPatterns and conceptsHistoricallyExamined may ONLY be derived from PAST QUESTION BANK items below. If the bank is empty, leave both arrays empty. Never invent historical exam trends.
practice.* items are AI study aids and must remain clearly distinct from bank-derived patterns.

Material title: ${material.title}
Subject: ${material.subject || ""}
Academic level: ${material.academicLevel || ""}
Topic title: ${topic.title}
Topic summary: ${topic.summary || ""}
Known source pages: ${(topic.sourcePages || []).join(", ") || "unknown"}

SIBLING TOPICS:
${JSON.stringify(siblingTopics)}

LIBRARY CATALOGUE (verified only):
${JSON.stringify(library)}

PAST QUESTION BANK (verified LCAPS items only; may be empty):
${JSON.stringify(pastQuestions)}

SOURCE TEXT:
${sourceText || "(no page text available)"}

Return ONLY JSON with this shape:
{
  "overview": {
    "introduction": "string",
    "whatItCovers": "string",
    "whyItMatters": "string",
    "courseRelevance": "string"
  },
  "subtopics": [
    {
      "title": "string",
      "explanation": "detailed teaching explanation",
      "sourcePages": [1],
      "sourceExcerpts": ["short quote"],
      "order": 0,
      "grounded": true
    }
  ],
  "explanations": {
    "progressiveBody": "long structured explanation from foundation to advanced",
    "terminology": [{ "term": "string", "definition": "string" }]
  },
  "keyInsights": {
    "criticalConcepts": ["string"],
    "definitions": ["string"],
    "relationships": ["string"],
    "commonConfusions": ["string"]
  },
  "furtherLearning": {
    "relatedTopicIds": ["topic-id"],
    "relatedSubtopics": ["string"],
    "prerequisites": ["string"],
    "librarySuggestions": [
      {
        "title": "string",
        "reason": "string",
        "resourceId": "id or null",
        "type": "library"
      }
    ]
  },
  "examIntelligence": {
    "disclaimer": "Practice items are AI-generated study aids, not guaranteed exam questions.",
    "observedPatterns": [],
    "likelyFormats": ["MCQ", "short answer", "essay"],
    "conceptsHistoricallyExamined": [],
    "answeringApproaches": ["string"],
    "practice": {
      "mcqs": [
        {
          "prompt": "string",
          "options": ["A", "B", "C", "D"],
          "correctIndex": 0,
          "explanation": "string"
        }
      ],
      "shortAnswer": [
        { "prompt": "string", "modelAnswer": "string", "tips": "string" }
      ],
      "essay": [
        { "prompt": "string", "outline": ["string"], "tips": "string" }
      ]
    }
  },
  "knowledgeCheck": {
    "questions": [
      {
        "type": "mcq",
        "prompt": "string",
        "options": ["A", "B", "C", "D"],
        "correctIndex": 0,
        "answer": "A",
        "explanation": "string",
        "skill": "comprehension"
      }
    ]
  },
  "sourceGaps": ["string"],
  "sourcePages": [1]
}

Requirements:
- At least 2 subtopics when source supports it.
- progressiveBody must teach, not merely summarise.
- Include 3–6 knowledge-check questions mixing comprehension/application/critical.
- Include at least 2 MCQ practice items and 1 short-answer practice item.
- observedPatterns and conceptsHistoricallyExamined must stay empty unless PAST QUESTION BANK has matching items; paraphrase patterns only from those prompts/tags.
- Mark subtopic grounded=false only for carefully flagged general academic bridging that is not in the source; prefer grounded=true.`;

  let raw = "";
  const enrichBudgets = [SOURCE_CHAR_LIMIT, 7_000, 4_500];
  let lastError: unknown;

  for (const budget of enrichBudgets) {
    const clippedSource = fitTextForGroq(sourceText, budget).text;
    const clippedPrompt = prompt.replace(
      sourceText || "(no page text available)",
      clippedSource || "(no page text available)",
    );
    try {
      const completion = await client.chat.completions.create({
        model: GROQ_TEXT_MODEL,
        temperature: 0.25,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You create rigorous, grounded academic learning packs. Reply with valid JSON only. Never invent citations or catalogue items.",
          },
          { role: "user", content: clippedPrompt },
        ],
      });
      raw = stripJsonFence(completion.choices[0]?.message?.content || "");
      if (!raw) throw new Error("Groq returned empty lesson content");
      lastError = undefined;
      break;
    } catch (error) {
      lastError = error;
      if (!isGroqTokenLimitError(error)) {
        throw new Error(friendlyGroqError(error));
      }
      console.warn(
        `Lesson enrich too large at ${budget} chars for topic ${topicId}; retrying smaller`,
      );
      await pauseForGroqBudget(10_000);
    }
  }

  if (!raw) {
    throw new Error(friendlyGroqError(lastError));
  }

  const parsed = JSON.parse(raw) as Record<string, any>;
  const allowedTopicIds = new Set(
    siblingTopics.map((item) => item.id).filter(Boolean) as string[],
  );
  const allowedResourceIds = new Set(library.map((item) => item.resourceId));

  const subtopics = Array.isArray(parsed.subtopics)
    ? parsed.subtopics
        .filter((row: any) => typeof row?.title === "string" && row.title.trim())
        .map((row: any, index: number) => ({
          id: randomUUID(),
          title: String(row.title).trim(),
          explanation:
            typeof row.explanation === "string" ? row.explanation.trim() : "",
          sourcePages: asNumberArray(row.sourcePages),
          sourceExcerpts: asStringArray(row.sourceExcerpts),
          order: typeof row.order === "number" ? row.order : index,
          grounded: row.grounded !== false,
        }))
    : [];

  const librarySuggestions = Array.isArray(
    parsed.furtherLearning?.librarySuggestions,
  )
    ? parsed.furtherLearning.librarySuggestions
        .filter((row: any) => typeof row?.title === "string")
        .map((row: any) => {
          const resourceId =
            typeof row.resourceId === "string" &&
            allowedResourceIds.has(row.resourceId)
              ? row.resourceId
              : null;
          return {
            title: String(row.title).trim(),
            reason: typeof row.reason === "string" ? row.reason : "",
            resourceId,
            type: resourceId ? "library" : "other",
          };
        })
        .filter(
          (row: { resourceId: string | null; type: string }) =>
            row.resourceId || row.type === "other",
        )
        // Drop unverified invented catalogue titles
        .filter((row: { resourceId: string | null }) => Boolean(row.resourceId))
    : [];

  const knowledgeQuestions = Array.isArray(parsed.knowledgeCheck?.questions)
    ? parsed.knowledgeCheck.questions
        .filter((row: any) => typeof row?.prompt === "string")
        .map((row: any) => ({
          id: randomUUID(),
          type:
            row.type === "short" || row.type === "apply" ? row.type : "mcq",
          prompt: String(row.prompt).trim(),
          options: asStringArray(row.options),
          correctIndex:
            typeof row.correctIndex === "number" ? row.correctIndex : undefined,
          answer: typeof row.answer === "string" ? row.answer : "",
          explanation:
            typeof row.explanation === "string" ? row.explanation : "",
          skill:
            row.skill === "application" || row.skill === "critical"
              ? row.skill
              : "comprehension",
        }))
    : [];

  const lesson = await AiTopicLesson.findOneAndUpdate(
    { material: materialId, topicId },
    {
      $set: {
        topicTitle: topic.title,
        status: "ready",
        error: "",
        overview: {
          introduction: String(parsed.overview?.introduction || "").trim(),
          whatItCovers: String(parsed.overview?.whatItCovers || "").trim(),
          whyItMatters: String(parsed.overview?.whyItMatters || "").trim(),
          courseRelevance: String(parsed.overview?.courseRelevance || "").trim(),
        },
        subtopics,
        explanations: {
          progressiveBody: String(
            parsed.explanations?.progressiveBody || "",
          ).trim(),
          terminology: Array.isArray(parsed.explanations?.terminology)
            ? parsed.explanations.terminology
                .filter(
                  (row: any) =>
                    typeof row?.term === "string" &&
                    typeof row?.definition === "string",
                )
                .map((row: any) => ({
                  term: row.term.trim(),
                  definition: row.definition.trim(),
                }))
            : [],
        },
        keyInsights: {
          criticalConcepts: asStringArray(parsed.keyInsights?.criticalConcepts),
          definitions: asStringArray(parsed.keyInsights?.definitions),
          relationships: asStringArray(parsed.keyInsights?.relationships),
          commonConfusions: asStringArray(parsed.keyInsights?.commonConfusions),
        },
        furtherLearning: {
          relatedTopicIds: asStringArray(
            parsed.furtherLearning?.relatedTopicIds,
          ).filter((id) => allowedTopicIds.has(id)),
          relatedSubtopics: asStringArray(
            parsed.furtherLearning?.relatedSubtopics,
          ),
          prerequisites: asStringArray(parsed.furtherLearning?.prerequisites),
          librarySuggestions,
        },
        examIntelligence: {
          disclaimer:
            String(parsed.examIntelligence?.disclaimer || "").trim() ||
            "Practice items are AI-generated study aids, not guaranteed exam questions. Observed patterns are only listed when supported by available past-question data.",
          observedPatterns: pastQuestions.length
            ? asStringArray(parsed.examIntelligence?.observedPatterns).slice(
                0,
                8,
              )
            : [],
          likelyFormats: asStringArray(parsed.examIntelligence?.likelyFormats),
          conceptsHistoricallyExamined: pastQuestions.length
            ? asStringArray(
                parsed.examIntelligence?.conceptsHistoricallyExamined,
              ).slice(0, 8)
            : [],
          answeringApproaches: asStringArray(
            parsed.examIntelligence?.answeringApproaches,
          ),
          practice: {
            mcqs: Array.isArray(parsed.examIntelligence?.practice?.mcqs)
              ? parsed.examIntelligence.practice.mcqs
                  .filter((row: any) => typeof row?.prompt === "string")
                  .map((row: any) => ({
                    prompt: row.prompt,
                    options: asStringArray(row.options),
                    correctIndex:
                      typeof row.correctIndex === "number"
                        ? row.correctIndex
                        : 0,
                    explanation:
                      typeof row.explanation === "string"
                        ? row.explanation
                        : "",
                  }))
              : [],
            shortAnswer: Array.isArray(
              parsed.examIntelligence?.practice?.shortAnswer,
            )
              ? parsed.examIntelligence.practice.shortAnswer
                  .filter((row: any) => typeof row?.prompt === "string")
                  .map((row: any) => ({
                    prompt: row.prompt,
                    modelAnswer:
                      typeof row.modelAnswer === "string"
                        ? row.modelAnswer
                        : "",
                    tips: typeof row.tips === "string" ? row.tips : "",
                  }))
              : [],
            essay: Array.isArray(parsed.examIntelligence?.practice?.essay)
              ? parsed.examIntelligence.practice.essay
                  .filter((row: any) => typeof row?.prompt === "string")
                  .map((row: any) => ({
                    prompt: row.prompt,
                    outline: asStringArray(row.outline),
                    tips: typeof row.tips === "string" ? row.tips : "",
                  }))
              : [],
          },
        },
        knowledgeCheck: { questions: knowledgeQuestions },
        sourceGaps: asStringArray(parsed.sourceGaps),
        sourcePages: asNumberArray(parsed.sourcePages).length
          ? asNumberArray(parsed.sourcePages)
          : topic.sourcePages || [],
        generatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  // Mirror a short teaching blurb onto the outline topic for list views.
  const topicIndex = material.topics.findIndex((item) => item.id === topicId);
  if (topicIndex >= 0) {
    material.topics[topicIndex].detailedExplanation =
      lesson?.overview?.whatItCovers ||
      lesson?.explanations?.progressiveBody?.slice(0, 1200) ||
      material.topics[topicIndex].detailedExplanation ||
      "";
    if (lesson?.keyInsights?.criticalConcepts?.length) {
      material.topics[topicIndex].keyPoints =
        lesson.keyInsights.criticalConcepts.slice(0, 6);
    }
    await material.save();
  }

  return lesson;
}

export async function maybeAdvanceMaterialAfterEnrichment(materialId: string) {
  const [pending, generating, failed, ready, material] = await Promise.all([
    AiTopicLesson.countDocuments({ material: materialId, status: "pending" }),
    AiTopicLesson.countDocuments({
      material: materialId,
      status: "generating",
    }),
    AiTopicLesson.countDocuments({ material: materialId, status: "failed" }),
    AiTopicLesson.countDocuments({ material: materialId, status: "ready" }),
    AiStudyMaterial.findById(materialId),
  ]);

  if (!material) return;
  if (pending > 0 || generating > 0) return;

  if (ready === 0 && failed > 0) {
    await AiStudyMaterial.findByIdAndUpdate(materialId, {
      status: "failed",
      processingStep: "failed",
      error: "Topic lesson enrichment failed for all topics",
      lastProcessedAt: new Date(),
    });
    return;
  }

  await AiStudyMaterial.findByIdAndUpdate(materialId, {
    status: "awaiting_review",
    processingStep: "awaiting_review",
    error:
      failed > 0
        ? `${failed} topic lesson(s) failed enrichment; review remaining content`
        : "",
    lastProcessedAt: new Date(),
  });
}
