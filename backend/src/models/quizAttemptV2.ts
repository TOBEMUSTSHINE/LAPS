import mongoose, { Schema, Document } from "mongoose";

export type AttemptStatus =
  | "in_progress"
  | "submitted"
  | "auto_submitted"
  | "disqualified"
  | "expired";

export type ViolationType =
  | "tab_leave"
  | "window_blur"
  | "copy"
  | "paste"
  | "cut"
  | "context_menu"
  | "screenshot_attempt"
  | "fullscreen_exit"
  | "no_face"
  | "multiple_faces"
  | "face_away"
  | "webcam_lost"
  | "suspicious_movement"
  | "devtools"
  | "other";

export interface IAttemptResponse {
  questionId: mongoose.Types.ObjectId;
  selectedKey?: string | null;
  answeredAt?: Date | null;
  isCorrect?: boolean | null;
  marksAwarded?: number | null;
}

export interface IAttemptViolation {
  type: ViolationType;
  at: Date;
  detail?: string;
}

export interface IQuizAttemptV2 extends Document {
  competition: mongoose.Types.ObjectId;
  stageId: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  status: AttemptStatus;
  questionOrder: mongoose.Types.ObjectId[];
  /** questionId → shuffled option keys shown to student */
  optionOrders: Map<string, string[]>;
  responses: IAttemptResponse[];
  score: number;
  totalPossible: number;
  percent: number;
  attemptNumber: number;
  isPractice: boolean;
  startedAt: Date;
  /** Server-authoritative deadline */
  endsAt: Date;
  submittedAt?: Date | null;
  violations: IAttemptViolation[];
  disqualifiedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResponseSchema = new Schema(
  {
    questionId: { type: Schema.Types.ObjectId, ref: "QuizQuestion", required: true },
    selectedKey: { type: String, default: null },
    answeredAt: { type: Date, default: null },
    isCorrect: { type: Boolean, default: null },
    marksAwarded: { type: Number, default: null },
  },
  { _id: false },
);

const ViolationSchema = new Schema(
  {
    type: { type: String, required: true },
    at: { type: Date, default: Date.now },
    detail: { type: String },
  },
  { _id: false },
);

const QuizAttemptV2Schema = new Schema(
  {
    competition: {
      type: Schema.Types.ObjectId,
      ref: "QuizCompetition",
      required: true,
      index: true,
    },
    stageId: { type: Schema.Types.ObjectId, required: true, index: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        "in_progress",
        "submitted",
        "auto_submitted",
        "disqualified",
        "expired",
      ],
      default: "in_progress",
      index: true,
    },
    questionOrder: [{ type: Schema.Types.ObjectId, ref: "QuizQuestion" }],
    optionOrders: { type: Map, of: [String], default: () => new Map() },
    responses: { type: [ResponseSchema], default: [] },
    score: { type: Number, default: 0 },
    totalPossible: { type: Number, default: 0 },
    percent: { type: Number, default: 0 },
    attemptNumber: { type: Number, default: 1 },
    isPractice: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    endsAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    violations: { type: [ViolationSchema], default: [] },
    disqualifiedReason: { type: String },
  },
  { timestamps: true },
);

QuizAttemptV2Schema.index({ competition: 1, stageId: 1, user: 1 });
QuizAttemptV2Schema.index({ user: 1, createdAt: -1 });
QuizAttemptV2Schema.index({ status: 1, endsAt: 1 });

export default mongoose.model<IQuizAttemptV2>(
  "QuizAttemptV2",
  QuizAttemptV2Schema,
);
