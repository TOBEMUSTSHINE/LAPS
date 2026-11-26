import mongoose, { Schema, Document } from "mongoose";

export interface IStudyProgress extends Document {
  user: mongoose.Types.ObjectId;
  material: mongoose.Types.ObjectId;
  completedTopics: string[];
  lastTopic?: string;
  percent: number;
  createdAt: Date;
  updatedAt: Date;
}

const StudyProgressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    material: {
      type: Schema.Types.ObjectId,
      ref: "AiStudyMaterial",
      required: true,
    },
    completedTopics: [{ type: String }],
    lastTopic: { type: String },
    percent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true },
);

StudyProgressSchema.index({ user: 1, material: 1 }, { unique: true });

export default mongoose.model<IStudyProgress>(
  "StudyProgress",
  StudyProgressSchema,
);
