import mongoose, { Schema, Document } from "mongoose";

export type NotificationType =
  | "system"
  | "assignment"
  | "lab_result"
  | "alert"
  | "broadcast"
  | "dues"
  | "election"
  | "chat"
  | "quiz"
  | "event"
  | "event_reminder"
  | "academic"
  | "learning"
  | "admin";

export type NotificationPriority = "low" | "normal" | "high" | "critical";

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  isRead: boolean;
  link?: string;
  /** Groups a blast so clients can style/dedupe. */
  broadcastId?: string;
  audienceLabel?: string;
  /** Safe lock-screen preview (no private details). */
  pushBody?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "system",
        "assignment",
        "lab_result",
        "alert",
        "broadcast",
        "dues",
        "election",
        "chat",
        "quiz",
        "event",
        "event_reminder",
        "academic",
        "learning",
        "admin",
      ],
      default: "system",
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "normal", "high", "critical"],
      default: "normal",
    },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String },
    broadcastId: { type: String, index: true },
    audienceLabel: { type: String },
    pushBody: { type: String },
  },
  { timestamps: true },
);

NotificationSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model<INotification>(
  "Notification",
  NotificationSchema,
);
