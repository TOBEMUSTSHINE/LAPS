/**
 * Turn raw activity details into plain, readable copy.
 * Strips database ids and rewrites common technical phrases.
 */
export function plainActivityDetails(
  action: string,
  details?: string | null,
): string {
  const raw = (details || "").trim();
  const act = (action || "").trim().toLowerCase();

  if (!raw) {
    if (act.includes("verified dues")) {
      return "Marked a student’s dues receipt as paid.";
    }
    if (act.includes("rejected dues")) {
      return "Rejected a student’s dues receipt.";
    }
    return "";
  }

  // Old dues logs: "Submission <id> for user <id>" (full or truncated ids)
  if (
    /submission\s+[a-f0-9]{6,24}/i.test(raw) ||
    (/submission/i.test(raw) && /for\s+user/i.test(raw))
  ) {
    if (act.includes("reject")) {
      return "Rejected a student’s dues receipt after review.";
    }
    return "Verified a student’s dues receipt and marked dues as paid.";
  }

  if (/matric\s+\w+\s+for\s+user\s+[a-f0-9]{6,24}/i.test(raw)) {
    if (/flag|reject|correction/i.test(raw) || act.includes("flag")) {
      return "Asked a student to correct their matric number.";
    }
    return "Confirmed a student’s matric number.";
  }

  if (/ai access\s+(granted|revoked)\s+for\s+user\s+[a-f0-9]{6,24}/i.test(raw)) {
    return /granted/i.test(raw)
      ? "Turned on AI study access for a student."
      : "Turned off AI study access for a student.";
  }

  if (/^user updated:\s*[a-f0-9]{6,24}$/i.test(raw)) {
    return "Updated a member’s account details.";
  }

  // Strip any hex ids (full ObjectIds or shorter leaked fragments)
  let cleaned = raw
    .replace(/\b[a-f0-9]{24}\b/gi, "")
    .replace(/\b[a-f0-9]{8,23}\b/gi, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\bfor user\b/gi, "for a student")
    .replace(/\bSubmission\b/gi, "Dues receipt")
    .trim()
    .replace(/^[-–—·,.:\s]+|[-–—·,.:\s]+$/g, "");

  if (!cleaned || /^dues receipt\.?$/i.test(cleaned)) {
    if (act.includes("reject")) {
      return "Rejected a student’s dues receipt after review.";
    }
    if (act.includes("verified") || act.includes("dues")) {
      return "Verified a student’s dues receipt and marked dues as paid.";
    }
    return "Completed an account action.";
  }

  if (!/[.!?]$/.test(cleaned)) {
    cleaned = `${cleaned}.`;
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/** Whether details add useful info beyond the action title. */
export function activityDetailsMatter(action: string, details: string) {
  const a = action.trim().toLowerCase().replace(/[.!]+$/, "");
  const d = details.trim().toLowerCase().replace(/[.!]+$/, "");
  if (!d) return false;
  if (d === a) return false;
  if (d.startsWith(a) && d.length <= a.length + 12) return false;
  return true;
}
