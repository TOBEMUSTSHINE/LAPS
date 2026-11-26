import mongoose, { Schema, Document } from "mongoose";

export const AI_STUDY_STATUSES = [
  "uploaded",
  "queued",
  "extracting",
  "analysing",
  "indexing",
  "awaiting_review",
  "published",
  /** @deprecated Legacy student-visible status — still accepted */
  "ready",
  /** @deprecated Legacy in-progress umbrella — still accepted */
  "processing",
  "failed",
] as const;

export type AiStudyStatus = (typeof AI_STUDY_STATUSES)[number];

/** Statuses students with AI access may see. */
export const STUDENT_VISIBLE_STATUSES: AiStudyStatus[] = [
  "ready",
  "published",
];

export function isStudentVisibleStatus(status: string): boolean {
  return status === "ready" || status === "published";
}

export function isInProgressStatus(status: string): boolean {
  return (
    status === "uploaded" ||
    status === "queued" ||
    status === "extracting" ||
    status === "analysing" ||
    status === "indexing" ||
    status === "processing"
  );
}

export interface IStudyTopic {
  id?: string;
  title: string;
  summary: string;
  keyPoints: string[];
  parentId?: string | null;
  order?: number;
  learningObjectives?: string[];
  detailedExplanation?: string;
  sourcePages?: number[];
  sourceExcerpts?: string[];
}

export interface IExtractionMeta {
  pageCount: number;
  ocrUsed: boolean;
  confidence: "high" | "medium" | "low" | "unknown";
  warnings: string[];
  charCount: number;
  method:
    | "source_text"
    | "plain_text_file"
    | "pdf_text"
    | "docx_text"
    | "gemini_pdf"
    | "none";
}

export interface IAiStudyMaterial extends Document {
  title: string;
  description?: string;
  subject?: string;
  academicLevel?: string;
  fileUrl?: string;
  mimeType?: string;
  sourceText?: string;
  uploadedBy: mongoose.Types.ObjectId;
  status: AiStudyStatus;
  processingStep?: string;
  retryCount: number;
  lastProcessedAt?: Date | null;
  topics: IStudyTopic[];
  extraction?: IExtractionMeta;
  publishedAt?: Date | null;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TopicSchema = new Schema(
  {
    id: { type: String },
    title: { type: String, required: true },
    summary: { type: String, default: "" },
    keyPoints: [{ type: String }],
    parentId: { type: String, default: null },
    order: { type: Number, default: 0 },
    learningObjectives: [{ type: String }],
    detailedExplanation: { type: String, default: "" },
    sourcePages: [{ type: Number }],
    sourceExcerpts: [{ type: String }],
  },
  { _id: false },
);

const ExtractionSchema = new Schema(
  {
    pageCount: { type: Number, default: 0 },
    ocrUsed: { type: Boolean, default: false },
    confidence: {
      type: String,
      enum: ["high", "medium", "low", "unknown"],
      default: "unknown",
    },
    warnings: [{ type: String }],
    charCount: { type: Number, default: 0 },
    method: {
      type: String,
      enum: [
        "source_text",
        "plain_text_file",
        "pdf_text",
        "docx_text",
        "gemini_pdf",
        "none",
      ],
      default: "none",
    },
  },
  { _id: false },
);

const AiStudyMaterialSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    subject: { type: String },
    academicLevel: { type: String },
    fileUrl: { type: String },
    mimeType: { type: String },
    sourceText: { type: String },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    status: {
      type: String,
      enum: AI_STUDY_STATUSES,
      default: "uploaded",
    },
    processingStep: { type: String, default: "" },
    retryCount: { type: Number, default: 0 },
    lastProcessedAt: { type: Date, default: null },
    topics: { type: [TopicSchema], default: [] },
    extraction: { type: ExtractionSchema, default: undefined },
    publishedAt: { type: Date, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "user", default: null },
    reviewedAt: { type: Date, default: null },
    error: { type: String, default: "" },
  },
  { timestamps: true },
);

AiStudyMaterialSchema.index({ status: 1, createdAt: -1 });
AiStudyMaterialSchema.index({ academicLevel: 1, subject: 1 });

export default mongoose.model<IAiStudyMaterial>(
  "AiStudyMaterial",
  AiStudyMaterialSchema,
);
