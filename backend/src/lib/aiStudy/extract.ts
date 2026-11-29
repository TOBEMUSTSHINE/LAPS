import mammoth from "mammoth";
import type { IExtractionMeta } from "../../models/aiStudyMaterial";

export type ExtractedPage = {
  pageNumber: number;
  text: string;
  headings: string[];
};

export type ExtractionResult = {
  pages: ExtractedPage[];
  meta: IExtractionMeta;
  /** Combined text for topic analysis (may be truncated). */
  combinedText: string;
};

const PAGE_CHAR_TARGET = 2800;
/** Keep a wider local extract for page storage; Groq calls budget separately. */
const MAX_COMBINED_CHARS = 120000;

function headingsFromText(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && line.length < 120)
    .filter(
      (line) =>
        /^[A-Z0-9][A-Z0-9\s\-:]{4,}$/.test(line) || /^#{1,3}\s/.test(line),
    )
    .slice(0, 8)
    .map((line) => line.replace(/^#+\s*/, ""));
}

function splitIntoPages(raw: string): ExtractedPage[] {
  const cleaned = raw.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  const byBreak = cleaned
    .split(/\n\s*\f\s*\n|\f/)
    .map((part) => part.trim())
    .filter(Boolean);

  const chunks =
    byBreak.length > 1
      ? byBreak
      : (() => {
          const parts: string[] = [];
          let remaining = cleaned;
          while (remaining.length > 0) {
            if (remaining.length <= PAGE_CHAR_TARGET) {
              parts.push(remaining);
              break;
            }
            let cut = remaining.lastIndexOf("\n\n", PAGE_CHAR_TARGET);
            if (cut < PAGE_CHAR_TARGET * 0.4) {
              cut = remaining.lastIndexOf("\n", PAGE_CHAR_TARGET);
            }
            if (cut < PAGE_CHAR_TARGET * 0.4) cut = PAGE_CHAR_TARGET;
            parts.push(remaining.slice(0, cut).trim());
            remaining = remaining.slice(cut).trim();
          }
          return parts.filter(Boolean);
        })();

  return chunks.map((text, index) => ({
    pageNumber: index + 1,
    text,
    headings: headingsFromText(text),
  }));
}

function metaFromPages(
  pages: ExtractedPage[],
  method: IExtractionMeta["method"],
  warnings: string[] = [],
  confidence: IExtractionMeta["confidence"] = "high",
): IExtractionMeta {
  const charCount = pages.reduce((sum, page) => sum + page.text.length, 0);
  return {
    pageCount: pages.length,
    ocrUsed: false,
    confidence,
    warnings,
    charCount,
    method,
  };
}

function combinedFromPages(pages: ExtractedPage[]) {
  return pages
    .map((page) => `--- Page ${page.pageNumber} ---\n${page.text}`)
    .join("\n\n")
    .slice(0, MAX_COMBINED_CHARS);
}

function sniffKind(buffer: Buffer): "pdf" | "docx" | "text" | "unknown" {
  if (buffer.length >= 4) {
    const head = buffer.subarray(0, 5).toString("utf8");
    if (head.startsWith("%PDF")) return "pdf";
    // DOCX/DOCX-like zip packages start with PK
    if (buffer[0] === 0x50 && buffer[1] === 0x4b) return "docx";
  }
  const sample = buffer.subarray(0, Math.min(buffer.length, 2048)).toString("utf8");
  if (/^[\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]+$/m.test(sample)) return "text";
  return "unknown";
}

function resolveKind(input: {
  buffer: Buffer;
  mimeType?: string;
  headerType?: string;
  fileUrl?: string;
}): "pdf" | "docx" | "text" {
  const sniffed = sniffKind(input.buffer);
  if (sniffed === "pdf" || sniffed === "docx") return sniffed;

  const declared = [
    input.mimeType,
    input.headerType,
  ]
    .filter(Boolean)
    .map((value) => value!.toLowerCase().split(";")[0]!.trim());

  const url = (input.fileUrl || "").toLowerCase().split("?")[0] || "";

  if (
    declared.some((mime) => mime.includes("pdf")) ||
    url.endsWith(".pdf")
  ) {
    return "pdf";
  }

  if (
    declared.some(
      (mime) =>
        mime.includes("wordprocessingml") ||
        mime === "application/msword" ||
        mime.includes("officedocument.word"),
    ) ||
    url.endsWith(".docx") ||
    url.endsWith(".doc")
  ) {
    return "docx";
  }

  if (
    declared.some((mime) => mime.startsWith("text/")) ||
    url.endsWith(".txt") ||
    sniffed === "text"
  ) {
    return "text";
  }

  // Prefer PDF for academic uploads when type is ambiguous.
  return "pdf";
}

async function extractViaPdfParse(buffer: Buffer): Promise<ExtractionResult> {
  let parser:
    | { getText: () => Promise<any>; destroy: () => Promise<void> }
    | undefined;
  try {
    // Lazy-load pdf parser so runtime-only PDF engine issues do not crash app boot.
    const { PDFParse } = await import("pdf-parse");
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    const pages = (result.pages ?? [])
      .map((page) => ({
        pageNumber: page.num,
        text: (page.text || "").trim(),
        headings: headingsFromText(page.text || ""),
      }))
      .filter((page) => page.text.length > 0);

    if (pages.length === 0) {
      const fallback = splitIntoPages(result.text || "");
      if (fallback.length === 0) {
        return {
          pages: [],
          meta: metaFromPages(
            [],
            "pdf_text",
            [
              "No extractable text in PDF. Scanned/image-only PDFs are not supported yet — paste notes or upload a text-based PDF.",
            ],
            "low",
          ),
          combinedText: "",
        };
      }
      return {
        pages: fallback,
        meta: metaFromPages(
          fallback,
          "pdf_text",
          ["Used whole-document text split (page markers missing)"],
          "medium",
        ),
        combinedText: combinedFromPages(fallback),
      };
    }

    const confidence =
      pages.reduce((sum, page) => sum + page.text.length, 0) > 400
        ? "high"
        : "medium";

    return {
      pages,
      meta: metaFromPages(pages, "pdf_text", [], confidence),
      combinedText: combinedFromPages(pages),
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "PDF parser unavailable";
    return {
      pages: [],
      meta: metaFromPages(
        [],
        "pdf_text",
        [
          `PDF extraction unavailable (${message}). Try DOCX/text source, or ensure PDF runtime dependencies are installed on the server.`,
        ],
        "low",
      ),
      combinedText: "",
    };
  } finally {
    await parser?.destroy().catch(() => undefined);
  }
}

async function extractViaDocx(buffer: Buffer): Promise<ExtractionResult> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = (result.value || "").trim();
    const warnings = (result.messages || [])
      .map((message) => message.message)
      .filter(Boolean)
      .slice(0, 5);

    if (!text) {
      return {
        pages: [],
        meta: metaFromPages(
          [],
          "docx_text",
          [
            ...warnings,
            "No extractable text in Word document. Try exporting as PDF or paste notes.",
          ],
          "low",
        ),
        combinedText: "",
      };
    }

    const pages = splitIntoPages(text);
    return {
      pages,
      meta: metaFromPages(
        pages,
        "docx_text",
        warnings,
        warnings.length ? "medium" : "high",
      ),
      combinedText: combinedFromPages(pages),
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Word document parse failed";
    throw new Error(
      `Could not read Word document (${message}). Prefer .docx or PDF.`,
    );
  }
}

export async function extractMaterialContent(input: {
  title: string;
  sourceText?: string;
  fileUrl?: string;
  mimeType?: string;
}): Promise<ExtractionResult> {
  if (input.sourceText?.trim()) {
    const pages = splitIntoPages(input.sourceText);
    return {
      pages,
      meta: metaFromPages(pages, "source_text"),
      combinedText: combinedFromPages(pages),
    };
  }

  if (!input.fileUrl) {
    return {
      pages: [],
      meta: metaFromPages([], "none", ["No source text or file URL"]),
      combinedText: "",
    };
  }

  const response = await fetch(input.fileUrl);
  if (!response.ok) {
    throw new Error(`Failed to download file (${response.status})`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const headerType = response.headers.get("content-type") ?? "";
  const kind = resolveKind({
    buffer,
    mimeType: input.mimeType,
    headerType,
    fileUrl: input.fileUrl,
  });

  if (kind === "text") {
    const pages = splitIntoPages(buffer.toString("utf8"));
    return {
      pages,
      meta: metaFromPages(pages, "plain_text_file"),
      combinedText: combinedFromPages(pages),
    };
  }

  if (kind === "docx") {
    return extractViaDocx(buffer);
  }

  return extractViaPdfParse(buffer);
}
