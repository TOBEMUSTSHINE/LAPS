import mongoose, { Schema, Document } from "mongoose";

export type AiJobType = "process_material" | "enrich_topic";
export type AiJobStatus = "pending" | "running" | "done" | "failed";

export interface IAiProcessingJob extends Document {
  material: mongoose.Types.ObjectId;
  type: AiJobType;
  topicId?: string | null;
  status: AiJobStatus;
  attempts: number;
  maxAttempts: number;
  lastError?: string;
  lockedAt?: Date | null;
  availableAt: Date;
  logs: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AiProcessingJobSchema = new Schema(
  {
    material: {
      type: Schema.Types.ObjectId,
      ref: "AiStudyMaterial",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["process_material", "enrich_topic"],
      default: "process_material",
    },
    topicId: { type: String, default: null },
    status: {
      type: String,
      enum: ["pending", "running", "done", "failed"],
      default: "pending",
      index: true,
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    lastError: { type: String, default: "" },
    lockedAt: { type: Date, default: null },
    availableAt: { type: Date, default: () => new Date() },
    logs: { type: [String], default: [] },
  },
  { timestamps: true },
);

AiProcessingJobSchema.index({ status: 1, availableAt: 1 });

export default mongoose.model<IAiProcessingJob>(
  "AiProcessingJob",
  AiProcessingJobSchema,
);
