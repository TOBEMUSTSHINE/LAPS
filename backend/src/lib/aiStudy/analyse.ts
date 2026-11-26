import { randomUUID } from "crypto";
import type { IStudyTopic } from "../../models/aiStudyMaterial";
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

type RawTopic = {
  title?: string;
  summary?: string;
  keyPoints?: string[];
  learningObjectives?: string[];
  detailedExplanation?: string;
  sourcePages?: number[];
  sourceExcerpts?: string[];
  order?: number;
};

function normalizeTopics(raw: RawTopic[]): IStudyTopic[] {
  return raw
    .filter((topic) => typeof topic.title === "string" && topic.title.trim())
    .map((topic, index) => ({
      id: randomUUID(),
      title: topic.title!.trim(),
      summary: topic.summary?.trim() || "",
      keyPoints: Array.isArray(topic.keyPoints)
        ? topic.keyPoints.filter((point) => typeof point === "string")
        : [],
      parentId: null,
      order: typeof topic.order === "number" ? topic.order : index,
      learningObjectives: Array.isArray(topic.learningObjectives)
        ? topic.learningObjectives.filter((item) => typeof item === "string")
        : [],
      detailedExplanation: topic.detailedExplanation?.trim() || "",
      sourcePages: Array.isArray(topic.sourcePages)
        ? topic.sourcePages.filter((n) => typeof n === "number")
        : [],
      sourceExcerpts: Array.isArray(topic.sourceExcerpts)
        ? topic.sourceExcerpts.filter((item) => typeof item === "string")
        : [],
    }));
}

async function outlineOnce(input: {
  title: string;
  subject?: string;
  academicLevel?: string;
  description?: string;
  materialText: string;
  truncated: boolean;
  originalChars: number;
}) {
  const client = getGroqClient();
  const prompt = `You are an academic study assistant for LAPS (Lead City Association of Physiotherapy Students).
Create a clean TOPIC OUTLINE only (detailed teaching lessons are generated later per topic).
Ground every topic ONLY in the source. Do not invent topics unsupported by the material.
Prefer clear exam-relevant topic titles for physiotherapy students.
Keep summaries concise; include accurate sourcePages when possible.
${
  input.truncated
    ? `NOTE: Source was truncated for model limits (${input.originalChars} chars → excerpt). Prefer high-level topics spanning the whole document; do not invent missing sections.`
    : ""
}

Title: ${input.title}
Subject: ${input.subject || ""}
Level: ${input.academicLevel || ""}
Description: ${input.description || ""}

MATERIAL TEXT:
${input.materialText}

Respond ONLY with JSON:
{
  "topics": [
    {
      "title": "string",
      "summary": "string",
      "keyPoints": ["string"],
      "learningObjectives": ["string"],
      "detailedExplanation": "string",
      "sourcePages": [1],
      "sourceExcerpts": ["short quote from source"],
      "order": 0
    }
  ]
}`;

  const completion = await client.chat.completions.create({
    model: GROQ_TEXT_MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You extract grounded study topics from academic material. Reply with valid JSON only.",
      },
      { role: "user", content: prompt },
    ],
  });

  const text = stripJsonFence(completion.choices[0]?.message?.content || "");
  if (!text) {
    throw new Error("Groq returned an empty response");
  }

  const parsed = JSON.parse(text) as { topics?: RawTopic[] };
  if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) {
    throw new Error("Groq did not return topics");
  }

  const topics = normalizeTopics(parsed.topics);
  if (topics.length === 0) {
    throw new Error("Groq returned no usable topics");
  }
  return topics;
}

export async function analyseTopicsFromContent(input: {
  title: string;
  subject?: string;
  academicLevel?: string;
  description?: string;
  combinedText: string;
}): Promise<IStudyTopic[]> {
  requireGroqKey();

  if (!input.combinedText.trim()) {
    throw new Error("No extracted text available for topic analysis");
  }

  // Stay under free-tier ITPM (~7k). Retries wait so the minute budget can recover.
  const budgets = [6_000, 3_500, 2_000];
  let lastError: unknown;

  for (const maxChars of budgets) {
    const fitted = fitTextForGroq(input.combinedText, maxChars);
    try {
      return await outlineOnce({
        title: input.title,
        subject: input.subject,
        academicLevel: input.academicLevel,
        description: input.description,
        materialText: fitted.text,
        truncated: fitted.truncated,
        originalChars: fitted.originalChars,
      });
    } catch (error) {
      lastError = error;
      if (!isGroqTokenLimitError(error)) {
        throw new Error(friendlyGroqError(error));
      }
      console.warn(
        `Outline request too large at ${maxChars} chars; waiting then retrying smaller excerpt`,
      );
      await pauseForGroqBudget(12_000);
    }
  }

  throw new Error(friendlyGroqError(lastError));
}
