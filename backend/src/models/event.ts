import mongoose, { Schema, Document } from "mongoose";

export interface IEvent extends Document {
  title: string;
  description?: string;
  venue?: string;
  startAt: Date;
  endAt?: Date;
  coverUrl?: string;
  status: "draft" | "scheduled" | "published" | "cancelled";
  /** When status is scheduled, go live at this time */
  publishAt?: Date | null;
  createdBy: mongoose.Types.ObjectId;
  /** Set once students are notified that the event was published */
  publishedNotifiedAt?: Date | null;
  /** Set once the 15-minute reminder has been sent */
  reminder15SentAt?: Date | null;
  /** Set when status becomes cancelled */
  cancelledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    venue: { type: String },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    coverUrl: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published", "cancelled"],
      default: "published",
    },
    publishAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    publishedNotifiedAt: { type: Date, default: null },
    reminder15SentAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true },
);

EventSchema.index({ status: 1, publishAt: 1 });

export default mongoose.model<IEvent>("Event", EventSchema);
