import mongoose, { Schema, Document } from "mongoose";

export type LevelChangeStatus = "pending" | "approved" | "rejected";

export interface ILevelChangeRequest extends Document {
  user: mongoose.Types.ObjectId;
  fromLevel: string;
  toLevel: string;
  note?: string;
  status: LevelChangeStatus;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewNote?: string;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LevelChangeRequestSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    fromLevel: { type: String, required: true },
    toLevel: { type: String, required: true },
    note: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "user", default: null },
    reviewNote: { type: String },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

LevelChangeRequestSchema.index(
  { user: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  },
);

export default mongoose.model<ILevelChangeRequest>(
  "LevelChangeRequest",
  LevelChangeRequestSchema,
);
