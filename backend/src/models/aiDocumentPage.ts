import mongoose, { Schema, Document } from "mongoose";

export interface IAiDocumentPage extends Document {
  material: mongoose.Types.ObjectId;
  pageNumber: number;
  text: string;
  headings: string[];
  charCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const AiDocumentPageSchema = new Schema(
  {
    material: {
      type: Schema.Types.ObjectId,
      ref: "AiStudyMaterial",
      required: true,
      index: true,
    },
    pageNumber: { type: Number, required: true, min: 1 },
    text: { type: String, default: "" },
    headings: [{ type: String }],
    charCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

AiDocumentPageSchema.index({ material: 1, pageNumber: 1 }, { unique: true });

export default mongoose.model<IAiDocumentPage>(
  "AiDocumentPage",
  AiDocumentPageSchema,
);
