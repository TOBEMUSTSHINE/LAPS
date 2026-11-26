import mongoose, { Schema, Document } from "mongoose";

export interface IQuizAttempt extends Document {
  quiz: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  answers: number[];
  score: number;
  total: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema = new Schema(
  {
    quiz: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    answers: [{ type: Number }],
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

QuizAttemptSchema.index({ quiz: 1, user: 1 });

export default mongoose.model<IQuizAttempt>("QuizAttempt", QuizAttemptSchema);
