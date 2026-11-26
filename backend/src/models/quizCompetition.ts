import mongoose, { Schema, Document } from "mongoose";

export type CompetitionStatus =
  | "draft"
  | "registration"
  | "active"
  | "completed"
  | "archived";

export type CompetitionMode = "qualifier" | "live" | "hybrid";

export type StageType = "qualifier" | "live" | "practice";

export type StageStatus =
  | "draft"
  | "scheduled"
  | "open"
  | "closed"
  | "live"
  | "ended";

export type ResultsReveal = "immediate" | "pending" | "after_close";

export interface IStageQualification {
  minScore?: number;
  minPercent?: number;
  topN?: number;
}

export interface IStageProctoring {
  enabled: boolean;
  requireWebcam: boolean;
  maxViolations: number;
  disqualifyOnLeave: boolean;
  blockCopyPaste: boolean;
  requireFullscreen: boolean;
}

export interface IQuizStage {
  _id: mongoose.Types.ObjectId;
  name: string;
  type: StageType;
  order: number;
  status: StageStatus;
  instructions?: string;
  windowStart?: Date | null;
  windowEnd?: Date | null;
  durationMinutes: number;
  maxAttempts: number;
  questionIds: mongoose.Types.ObjectId[];
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showResults: ResultsReveal;
  qualification: IStageQualification;
  negativeMarking: boolean;
  proctoring: IStageProctoring;
  answeringDurationSec: number;
}

export interface ICompetitionEligibility {
  levels: string[];
  departments: string[];
  requireDues: boolean;
}

export interface IQuizCompetition extends Document {
  title: string;
  description?: string;
  bannerUrl?: string;
  status: CompetitionStatus;
  mode: CompetitionMode;
  instructions?: string;
  rules?: string;
  eligibility: ICompetitionEligibility;
  stages: IQuizStage[];
  registrationOpen: boolean;
  registrationStartAt?: Date | null;
  registrationEndAt?: Date | null;
  createdBy: mongoose.Types.ObjectId;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const QualificationSchema = new Schema(
  {
    minScore: { type: Number },
    minPercent: { type: Number },
    topN: { type: Number },
  },
  { _id: false },
);

const ProctoringSchema = new Schema(
  {
    enabled: { type: Boolean, default: true },
    requireWebcam: { type: Boolean, default: true },
    maxViolations: { type: Number, default: 1, min: 0 },
    disqualifyOnLeave: { type: Boolean, default: true },
    blockCopyPaste: { type: Boolean, default: true },
    requireFullscreen: { type: Boolean, default: true },
  },
  { _id: false },
);

const StageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["qualifier", "live", "practice"],
      required: true,
    },
    order: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "scheduled", "open", "closed", "live", "ended"],
      default: "draft",
    },
    instructions: { type: String },
    windowStart: { type: Date, default: null },
    windowEnd: { type: Date, default: null },
    durationMinutes: { type: Number, default: 45, min: 1 },
    maxAttempts: { type: Number, default: 1, min: 1 },
    questionIds: [{ type: Schema.Types.ObjectId, ref: "QuizQuestion" }],
    randomizeQuestions: { type: Boolean, default: true },
    randomizeOptions: { type: Boolean, default: true },
    showResults: {
      type: String,
      enum: ["immediate", "pending", "after_close"],
      default: "immediate",
    },
    qualification: { type: QualificationSchema, default: () => ({}) },
    negativeMarking: { type: Boolean, default: false },
    proctoring: {
      type: ProctoringSchema,
      default: () => ({
        enabled: true,
        requireWebcam: true,
        maxViolations: 1,
        disqualifyOnLeave: true,
        blockCopyPaste: true,
        requireFullscreen: true,
      }),
    },
    answeringDurationSec: { type: Number, default: 30, min: 5 },
  },
  { _id: true },
);

const EligibilitySchema = new Schema(
  {
    levels: [{ type: String }],
    departments: [{ type: String }],
    requireDues: { type: Boolean, default: false },
  },
  { _id: false },
);

const QuizCompetitionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    bannerUrl: { type: String },
    status: {
      type: String,
      enum: ["draft", "registration", "active", "completed", "archived"],
      default: "draft",
      index: true,
    },
    mode: {
      type: String,
      enum: ["qualifier", "live", "hybrid"],
      default: "qualifier",
    },
    instructions: { type: String },
    rules: { type: String },
    eligibility: {
      type: EligibilitySchema,
      default: () => ({ levels: [], departments: [], requireDues: false }),
    },
    stages: { type: [StageSchema], default: [] },
    registrationOpen: { type: Boolean, default: false },
    registrationStartAt: { type: Date, default: null },
    registrationEndAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

QuizCompetitionSchema.index({ status: 1, createdAt: -1 });
QuizCompetitionSchema.index({ "stages.type": 1, "stages.status": 1 });

export default mongoose.model<IQuizCompetition>(
  "QuizCompetition",
  QuizCompetitionSchema,
);
