import Groq from "groq-sdk";

/** Default model available on this Groq account (JSON mode verified). */
export const GROQ_TEXT_MODEL =
  process.env.GROQ_MODEL?.trim() || "qwen/qwen3.8-27b";

export function requireGroqKey() {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) {
    throw new Error("GROQ_API_KEY is not configured");
  }
  return key;
}

export function getGroqClient() {
  return new Groq({ apiKey: requireGroqKey() });
}

export function stripJsonFence(text: string) {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}
