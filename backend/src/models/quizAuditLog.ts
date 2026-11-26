import mongoose, { Schema, Document } from "mongoose";

export interface IQuizAuditLog extends Document {
  competition?: mongoose.Types.ObjectId | null;
  actor: mongoose.Types.ObjectId;
  action: string;
  detail?: string;
  meta?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAuditLogSchema = new Schema(
  {
    competition: {
      type: Schema.Types.ObjectId,
      ref: "QuizCompetition",
      default: null,
      index: true,
    },
    actor: { type: Schema.Types.ObjectId, ref: "user", required: true },
    action: { type: String, required: true, index: true },
    detail: { type: String },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

QuizAuditLogSchema.index({ createdAt: -1 });

export default mongoose.model<IQuizAuditLog>("QuizAuditLog", QuizAuditLogSchema);
