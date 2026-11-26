import mongoose, { Schema, Document } from "mongoose";

/** Conversation window after the requesting student sends their first message. */
export const CHAT_WINDOW_MS = 20 * 60 * 1000;

export type ChatThreadStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired";

export interface IChatThread extends Document {
  participants: mongoose.Types.ObjectId[];
  type: "direct" | "group";
  title?: string;
  createdBy: mongoose.Types.ObjectId;
  requestedBy?: mongoose.Types.ObjectId;
  status: ChatThreadStatus;
  acceptedAt?: Date;
  expiresAt?: Date;
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ChatThreadSchema = new Schema(
  {
    participants: [
      { type: Schema.Types.ObjectId, ref: "user", required: true },
    ],
    type: { type: String, enum: ["direct", "group"], default: "direct" },
    title: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: "user" },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "expired"],
      default: "pending",
      index: true,
    },
    acceptedAt: { type: Date },
    expiresAt: { type: Date },
    lastMessage: { type: String },
    lastMessageAt: { type: Date },
  },
  { timestamps: true },
);

ChatThreadSchema.index({ participants: 1 });
ChatThreadSchema.index({ expiresAt: 1 });

export default mongoose.model<IChatThread>("ChatThread", ChatThreadSchema);
