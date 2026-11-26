import mongoose, { Schema, Document } from "mongoose";

export interface IQuizOption {
  key: string;
  text: string;
}

export type QuizDifficulty = "easy" | "medium" | "hard";

export interface IQuizQuestion extends Document {
  prompt: string;
  imageUrl?: string;
  options: IQuizOption[];
  correctOptionKey: string;
  explanation?: string;
  subject?: string;
  academicLevel?: string;
  difficulty: QuizDifficulty;
  marks: number;
  negativeMarks: number;
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OptionSchema = new Schema(
  {
    key: { type: String, required: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const QuizQuestionSchema = new Schema(
  {
    prompt: { type: String, required: true, trim: true },
    imageUrl: { type: String },
    options: {
      type: [OptionSchema],
      validate: {
        validator: (value: IQuizOption[]) =>
          Array.isArray(value) && value.length >= 2 && value.length <= 6,
        message: "Questions need 2–6 options",
      },
    },
    correctOptionKey: { type: String, required: true },
    explanation: { type: String },
    subject: { type: String, trim: true, index: true },
    academicLevel: { type: String, trim: true, index: true },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    marks: { type: Number, default: 1, min: 0 },
    negativeMarks: { type: Number, default: 0, min: 0 },
    tags: [{ type: String, trim: true }],
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

QuizQuestionSchema.index({ subject: 1, academicLevel: 1, difficulty: 1 });
QuizQuestionSchema.index({ prompt: "text", subject: "text", tags: "text" });

export default mongoose.model<IQuizQuestion>("QuizQuestion", QuizQuestionSchema);
