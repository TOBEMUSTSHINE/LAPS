import mongoose, { Schema, Document } from "mongoose";

export type ChatMessageKind = "text" | "image" | "pdf" | "audio";

export interface IChatMessage extends Document {
  thread: mongoose.Types.ObjectId;
  sender: mongoose.Types.ObjectId;
  kind: ChatMessageKind;
  body?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  mimeType?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema(
  {
    thread: {
      type: Schema.Types.ObjectId,
      ref: "ChatThread",
      required: true,
      index: true,
    },
    sender: { type: Schema.Types.ObjectId, ref: "user", required: true },
    kind: {
      type: String,
      enum: ["text", "image", "pdf", "audio"],
      default: "text",
      required: true,
    },
    body: { type: String },
    attachmentUrl: { type: String },
    attachmentName: { type: String },
    mimeType: { type: String },
  },
  { timestamps: true },
);

export default mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);
