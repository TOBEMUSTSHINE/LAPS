import mongoose, { Schema, Document } from "mongoose";

export interface ILearningResource extends Document {
  title: string;
  description?: string;
  subject?: string;
  courseCode?: string;
  academicLevel?: string;
  fileUrl?: string;
  fileType?: string;
  uploadedBy: mongoose.Types.ObjectId;
  bookmarks: mongoose.Types.ObjectId[];
  visibility: "members" | "public";
  createdAt: Date;
  updatedAt: Date;
}

const LearningResourceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    subject: { type: String },
    courseCode: { type: String },
    academicLevel: { type: String },
    fileUrl: { type: String },
    fileType: { type: String },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    bookmarks: [{ type: Schema.Types.ObjectId, ref: "user" }],
    visibility: {
      type: String,
      enum: ["members", "public"],
      default: "members",
    },
  },
  { timestamps: true },
);

export default mongoose.model<ILearningResource>(
  "LearningResource",
  LearningResourceSchema,
);
