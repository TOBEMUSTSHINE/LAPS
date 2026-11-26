import mongoose, { Schema, Document } from "mongoose";

export type ParticipantStatus =
  | "registered"
  | "qualified"
  | "disqualified"
  | "competitor"
  | "spectator";

export interface IStageResult {
  stageId: mongoose.Types.ObjectId;
  bestAttemptId?: mongoose.Types.ObjectId | null;
  score: number;
  percent: number;
  qualified: boolean;
  attempts: number;
}

export type AppealStatus = "none" | "pending" | "accepted" | "rejected";

export interface IQuizAppeal {
  message: string;
  status: AppealStatus;
  submittedAt?: Date | null;
  reviewedAt?: Date | null;
  adminNote?: string;
}

export interface IQuizParticipant extends Document {
  competition: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  status: ParticipantStatus;
  displayName: string;
  academicLevel?: string;
  department?: string;
  stageResults: IStageResult[];
  liveScore: number;
  liveCorrect: number;
  liveWrong: number;
  joinedLiveAt?: Date | null;
  registeredAt: Date;
  appeal?: IQuizAppeal;
  createdAt: Date;
  updatedAt: Date;
}

const StageResultSchema = new Schema(
  {
    stageId: { type: Schema.Types.ObjectId, required: true },
    bestAttemptId: {
      type: Schema.Types.ObjectId,
      ref: "QuizAttemptV2",
      default: null,
    },
    score: { type: Number, default: 0 },
    percent: { type: Number, default: 0 },
    qualified: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
  },
  { _id: false },
);

const QuizParticipantSchema = new Schema(
  {
    competition: {
      type: Schema.Types.ObjectId,
      ref: "QuizCompetition",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        "registered",
        "qualified",
        "disqualified",
        "competitor",
        "spectator",
      ],
      default: "registered",
      index: true,
    },
    displayName: { type: String, required: true },
    academicLevel: { type: String },
    department: { type: String },
    stageResults: { type: [StageResultSchema], default: [] },
    liveScore: { type: Number, default: 0 },
    liveCorrect: { type: Number, default: 0 },
    liveWrong: { type: Number, default: 0 },
    joinedLiveAt: { type: Date, default: null },
    registeredAt: { type: Date, default: Date.now },
    appeal: {
      message: { type: String, default: "" },
      status: {
        type: String,
        enum: ["none", "pending", "accepted", "rejected"],
        default: "none",
      },
      submittedAt: { type: Date, default: null },
      reviewedAt: { type: Date, default: null },
      adminNote: { type: String, default: "" },
    },
  },
  { timestamps: true },
);

QuizParticipantSchema.index({ competition: 1, user: 1 }, { unique: true });
QuizParticipantSchema.index({ competition: 1, liveScore: -1 });

export default mongoose.model<IQuizParticipant>(
  "QuizParticipant",
  QuizParticipantSchema,
);
