import mongoose, { Schema, Document } from "mongoose";

export type LiveSessionStatus =
  | "lobby"
  | "running"
  | "paused"
  | "question_open"
  | "question_closed"
  | "revealing"
  | "ended";

export interface ILiveAnswer {
  user: mongoose.Types.ObjectId;
  selectedKey?: string | null;
  submittedAt: Date;
  isCorrect?: boolean | null;
  marksAwarded?: number | null;
  responseMs?: number | null;
}

export interface ILiveQuestionState {
  questionId: mongoose.Types.ObjectId;
  order: number;
  publishedAt?: Date | null;
  closedAt?: Date | null;
  answeringEndsAt?: Date | null;
  revealed: boolean;
  answers: ILiveAnswer[];
}

export interface IQuizSession extends Document {
  competition: mongoose.Types.ObjectId;
  stageId: mongoose.Types.ObjectId;
  status: LiveSessionStatus;
  questionIds: mongoose.Types.ObjectId[];
  currentIndex: number;
  questions: ILiveQuestionState[];
  answeringOpen: boolean;
  answeringDurationSec: number;
  answeringEndsAt?: Date | null;
  moderatorId: mongoose.Types.ObjectId;
  displayCode: string;
  startedAt?: Date | null;
  endedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LiveAnswerSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    selectedKey: { type: String, default: null },
    submittedAt: { type: Date, default: Date.now },
    isCorrect: { type: Boolean, default: null },
    marksAwarded: { type: Number, default: null },
    responseMs: { type: Number, default: null },
  },
  { _id: false },
);

const LiveQuestionStateSchema = new Schema(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "QuizQuestion",
      required: true,
    },
    order: { type: Number, required: true },
    publishedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    answeringEndsAt: { type: Date, default: null },
    revealed: { type: Boolean, default: false },
    answers: { type: [LiveAnswerSchema], default: [] },
  },
  { _id: false },
);

const QuizSessionSchema = new Schema(
  {
    competition: {
      type: Schema.Types.ObjectId,
      ref: "QuizCompetition",
      required: true,
      index: true,
    },
    stageId: { type: Schema.Types.ObjectId, required: true },
    status: {
      type: String,
      enum: [
        "lobby",
        "running",
        "paused",
        "question_open",
        "question_closed",
        "revealing",
        "ended",
      ],
      default: "lobby",
      index: true,
    },
    questionIds: [{ type: Schema.Types.ObjectId, ref: "QuizQuestion" }],
    currentIndex: { type: Number, default: -1 },
    questions: { type: [LiveQuestionStateSchema], default: [] },
    answeringOpen: { type: Boolean, default: false },
    answeringDurationSec: { type: Number, default: 30 },
    answeringEndsAt: { type: Date, default: null },
    moderatorId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    displayCode: { type: String, required: true, unique: true, index: true },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

QuizSessionSchema.index({ competition: 1, stageId: 1 }, { unique: true });

export default mongoose.model<IQuizSession>("QuizSession", QuizSessionSchema);
