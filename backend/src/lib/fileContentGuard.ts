/**
 * Magic-byte content sniffing — never trust filename extension or client MIME.
 */

export type DetectedKind =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "application/pdf"
  | "application/msword"
  | "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  | "text/plain"
  | "audio/mpeg"
  | "audio/mp4"
  | "audio/webm"
  | "audio/ogg"
  | "audio/wav"
  | "unknown";

export type ContentCheckResult =
  | { ok: true; detectedMime: DetectedKind }
  | { ok: false; detectedMime: DetectedKind; reason: string };

function startsWith(buf: Uint8Array, sig: number[], offset = 0) {
  if (buf.length < offset + sig.length) return false;
  return sig.every((byte, i) => buf[offset + i] === byte);
}

function asciiAt(buf: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...buf.slice(start, start + length));
}

/** Detect real type from the first bytes of a file. */
export function detectContentType(bytes: ArrayBuffer | Uint8Array): DetectedKind {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (buf.length < 4) return "unknown";

  // JPEG
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return "image/jpeg";
  // PNG
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    startsWith(buf, [0x52, 0x49, 0x46, 0x46]) &&
    buf.length >= 12 &&
    asciiAt(buf, 8, 4) === "WEBP"
  ) {
    return "image/webp";
  }
  // Explicitly reject SVG / HTML disguised as images
  const head = asciiAt(buf, 0, Math.min(64, buf.length)).toLowerCase();
  if (
    head.includes("<svg") ||
    head.includes("<!doctype html") ||
    head.includes("<html") ||
    head.startsWith("<?xml")
  ) {
    return "unknown";
  }

  // PDF
  if (asciiAt(buf, 0, 4) === "%PDF") return "application/pdf";

  // ZIP / OOXML (DOCX) — PK
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04]) || startsWith(buf, [0x50, 0x4b, 0x05, 0x06])) {
    // Without full zip walk we accept as DOCX candidate when route allows it;
    // callers that only allow PDF should not include this mime in their allow-list.
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }

  // Legacy DOC (OLE Compound File)
  if (startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return "application/msword";
  }

  // WAV: RIFF....WAVE
  if (
    startsWith(buf, [0x52, 0x49, 0x46, 0x46]) &&
    buf.length >= 12 &&
    asciiAt(buf, 8, 4) === "WAVE"
  ) {
    return "audio/wav";
  }

  // MP3 with ID3 or frame sync
  if (asciiAt(buf, 0, 3) === "ID3") return "audio/mpeg";
  const b0 = buf[0];
  const b1 = buf[1];
  if (b0 === 0xff && b1 != null && (b1 & 0xe0) === 0xe0) return "audio/mpeg";

  // OGG
  if (asciiAt(buf, 0, 4) === "OggS") return "audio/ogg";

  // EBML (WebM / Matroska)
  if (startsWith(buf, [0x1a, 0x45, 0xdf, 0xa3])) return "audio/webm";

  // ftyp.... (MP4 / M4A)
  if (buf.length >= 12 && asciiAt(buf, 4, 4) === "ftyp") return "audio/mp4";

  // Plain text heuristic (printable + whitespace)
  const sample = buf.slice(0, Math.min(256, buf.length));
  const printable = sample.every(
    (b) => b === 9 || b === 10 || b === 13 || (b >= 32 && b < 127),
  );
  if (printable && sample.length > 0) return "text/plain";

  return "unknown";
}

export const IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const satisfies readonly DetectedKind[];

export const DOCUMENT_MIMES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
] as const satisfies readonly DetectedKind[];

export const AUDIO_MIMES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/webm",
  "audio/ogg",
  "audio/wav",
] as const satisfies readonly DetectedKind[];

export function assertAllowedContent(
  bytes: ArrayBuffer | Uint8Array,
  allowed: readonly DetectedKind[],
  declaredMime?: string | null,
): ContentCheckResult {
  const detectedMime = detectContentType(bytes);
  if (detectedMime === "unknown" || !allowed.includes(detectedMime)) {
    return {
      ok: false,
      detectedMime,
      reason:
        "File content does not match an allowed type. Extension alone is not enough.",
    };
  }

  if (declaredMime) {
    const declared = declaredMime.toLowerCase().split(";")[0]?.trim() || "";
    // Skip loose / generic client declarations
    if (
      declared &&
      declared !== "application/octet-stream" &&
      declared !== "binary/octet-stream"
    ) {
      const aliases: Record<string, string> = {
        "image/jpg": "image/jpeg",
        "audio/x-wav": "audio/wav",
        "audio/wave": "audio/wav",
        "audio/x-m4a": "audio/mp4",
        "audio/m4a": "audio/mp4",
      };
      const normalized = aliases[declared] || declared;
      const familyOk =
        (detectedMime.startsWith("image/") && normalized.startsWith("image/")) ||
        (detectedMime.startsWith("audio/") && normalized.startsWith("audio/")) ||
        (detectedMime === "text/plain" && normalized.startsWith("text/")) ||
        (detectedMime.includes("wordprocessingml") &&
          (normalized.includes("word") || normalized.includes("officedocument"))) ||
        (detectedMime === "application/msword" &&
          (normalized.includes("msword") || normalized.includes("word"))) ||
        (detectedMime === "application/pdf" && normalized === "application/pdf");

      if (normalized !== detectedMime && !familyOk) {
        return {
          ok: false,
          detectedMime,
          reason: `Declared type (${declared}) does not match file content (${detectedMime}).`,
        };
      }
    }
  }

  return { ok: true, detectedMime };
}

/** Fetch the first N bytes of a remote UploadThing file for sniffing. */
export async function fetchFileHead(
  url: string,
  maxBytes = 64,
): Promise<Uint8Array> {
  const res = await fetch(url, {
    headers: { Range: `bytes=0-${maxBytes - 1}` },
  });
  if (!res.ok && res.status !== 206) {
    // Some CDNs ignore Range — fall back to full fetch then slice
    const full = await fetch(url);
    if (!full.ok) {
      throw new Error(`Could not fetch uploaded file (${full.status})`);
    }
    const buf = new Uint8Array(await full.arrayBuffer());
    return buf.slice(0, maxBytes);
  }
  return new Uint8Array(await res.arrayBuffer());
}
