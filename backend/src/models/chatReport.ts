import mongoose, { Schema, Document } from "mongoose";

export interface IChatReport extends Document {
  reporter: mongoose.Types.ObjectId;
  reportedUser: mongoose.Types.ObjectId;
  thread?: mongoose.Types.ObjectId;
  message?: mongoose.Types.ObjectId;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  resolvedBy?: mongoose.Types.ObjectId;
  resolutionNote?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ChatReportSchema = new Schema(
  {
    reporter: { type: Schema.Types.ObjectId, ref: "user", required: true },
    reportedUser: { type: Schema.Types.ObjectId, ref: "user", required: true },
    thread: { type: Schema.Types.ObjectId, ref: "ChatThread" },
    message: { type: Schema.Types.ObjectId, ref: "ChatMessage" },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "resolved", "dismissed"],
      default: "open",
      index: true,
    },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "user" },
    resolutionNote: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model<IChatReport>("ChatReport", ChatReportSchema);
