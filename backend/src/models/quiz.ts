import mongoose, { Schema, Document } from "mongoose";

export interface IQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  points: number;
}

export interface IQuiz extends Document {
  title: string;
  description?: string;
  subject?: string;
  academicLevel?: string;
  questions: IQuizQuestion[];
  published: boolean;
  timeLimitMinutes?: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema(
  {
    prompt: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number, required: true },
    points: { type: Number, default: 1 },
  },
  { _id: false },
);

const QuizSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    subject: { type: String },
    academicLevel: { type: String },
    questions: { type: [QuestionSchema], default: [] },
    published: { type: Boolean, default: false },
    timeLimitMinutes: { type: Number },
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IQuiz>("Quiz", QuizSchema);
