import mongoose, { Schema, Document } from "mongoose";

export interface IPushSubscription extends Document {
  user: mongoose.Types.ObjectId;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string;
  /** Kept after logout so announcements can still reach the browser. */
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt?: Date;
}

const PushSubscriptionSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    userAgent: { type: String },
    lastSeenAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model<IPushSubscription>(
  "PushSubscription",
  PushSubscriptionSchema,
);
