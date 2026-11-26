/**
 * Groq free / on-demand tiers often cap input tokens per minute (~7k).
 * Keep each request comfortably under that, leaving room for the prompt shell.
 */
export const GROQ_SAFE_INPUT_CHARS = Number(
  process.env.GROQ_SAFE_INPUT_CHARS || 12_000,
);

/** Rough heuristic — English academic text ≈ 4 chars/token. */
export function estimateTokens(text: string) {
  return Math.ceil(text.length / 4);
}

/**
 * Shrink long source text for a single Groq call.
 * Prefers head + evenly spaced middle samples + tail so outlines
 * aren't biased only to the first pages.
 */
export function fitTextForGroq(
  text: string,
  maxChars = GROQ_SAFE_INPUT_CHARS,
): { text: string; truncated: boolean; originalChars: number } {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxChars) {
    return {
      text: cleaned,
      truncated: false,
      originalChars: cleaned.length,
    };
  }

  const head = Math.floor(maxChars * 0.45);
  const tail = Math.floor(maxChars * 0.2);
  const midBudget = maxChars - head - tail - 80;
  const midChunk = Math.max(400, Math.floor(midBudget / 3));
  const midStart = head;
  const midEnd = Math.max(midStart, cleaned.length - tail);
  const span = Math.max(1, midEnd - midStart);

  const samples: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    const center = midStart + Math.floor(((i + 1) / 4) * span);
    const from = Math.max(midStart, center - Math.floor(midChunk / 2));
    samples.push(cleaned.slice(from, from + midChunk).trim());
  }

  const fitted = [
    cleaned.slice(0, head).trim(),
    "",
    "[… middle excerpts …]",
    ...samples.filter(Boolean),
    "",
    "[… end excerpt …]",
    cleaned.slice(-tail).trim(),
  ].join("\n\n");

  return {
    text: fitted.slice(0, maxChars),
    truncated: true,
    originalChars: cleaned.length,
  };
}

export function isGroqTokenLimitError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return (
    /request too large/i.test(message) ||
    /rate_limit_exceeded/i.test(message) ||
    /tokens per minute/i.test(message) ||
    /ITPM/i.test(message)
  );
}

export function friendlyGroqError(error: unknown) {
  if (isGroqTokenLimitError(error)) {
    return "Document is too large for the current Groq token limit. The system will retry with a smaller excerpt — tap Reprocess if it stays failed.";
  }
  return error instanceof Error ? error.message : "Groq request failed";
}

/** Space out Groq calls so free-tier ITPM budgets can recover. */
export async function pauseForGroqBudget(ms = 8_000) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
