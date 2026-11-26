import mongoose, { Schema, Document } from "mongoose";

export interface IElectionPosition {
  name: string;
  seats: number;
  description?: string;
}

export interface IElectionRequirements {
  requirePaidDues: boolean;
  requireConfirmedMatric: boolean;
  requireActiveMembership: boolean;
  requireNotBanned: boolean;
  requirePhone: boolean;
  requireEmailVerified: boolean;
  requireManifesto: boolean;
  requirePhoto: boolean;
  academicLevels: string[];
  allowedGenders: string[];
  departments: string[];
  faculties: string[];
  membershipStatuses: string[];
  minCgpa: number | null;
  maxCgpa: number | null;
  minManifestoWords: number | null;
  maxCandidatesPerPosition: number | null;
  customRules: string[];
}

export interface IElection extends Document {
  title: string;
  description?: string;
  startAt?: Date;
  endAt?: Date;
  status: "draft" | "open" | "closed";
  allowSelfVote: boolean;
  allowRegistration: boolean;
  registerStartAt?: Date;
  registerEndAt?: Date;
  requirements: IElectionRequirements;
  allowedPositions: string[];
  positions: IElectionPosition[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PositionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    seats: { type: Number, default: 1, min: 1 },
    description: { type: String, trim: true },
  },
  { _id: false },
);

const RequirementsSchema = new Schema(
  {
    requirePaidDues: { type: Boolean, default: true },
    requireConfirmedMatric: { type: Boolean, default: true },
    requireActiveMembership: { type: Boolean, default: true },
    requireNotBanned: { type: Boolean, default: true },
    requirePhone: { type: Boolean, default: false },
    requireEmailVerified: { type: Boolean, default: false },
    requireManifesto: { type: Boolean, default: false },
    requirePhoto: { type: Boolean, default: false },
    academicLevels: { type: [String], default: [] },
    allowedGenders: { type: [String], default: [] },
    departments: { type: [String], default: [] },
    faculties: { type: [String], default: [] },
    membershipStatuses: { type: [String], default: [] },
    minCgpa: { type: Number, default: null },
    maxCgpa: { type: Number, default: null },
    minManifestoWords: { type: Number, default: null },
    maxCandidatesPerPosition: { type: Number, default: null },
    customRules: { type: [String], default: [] },
  },
  { _id: false },
);

const ElectionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    startAt: { type: Date },
    endAt: { type: Date },
    status: {
      type: String,
      enum: ["draft", "open", "closed"],
      default: "draft",
    },
    allowSelfVote: { type: Boolean, default: true },
    allowRegistration: { type: Boolean, default: true },
    registerStartAt: { type: Date },
    registerEndAt: { type: Date },
    requirements: {
      type: RequirementsSchema,
      default: () => ({
        requirePaidDues: true,
        requireConfirmedMatric: true,
        requireActiveMembership: true,
        requireNotBanned: true,
        requirePhone: false,
        requireEmailVerified: false,
        requireManifesto: false,
        requirePhoto: false,
        academicLevels: [],
        allowedGenders: [],
        departments: [],
        faculties: [],
        membershipStatuses: [],
        minCgpa: null,
        maxCgpa: null,
        minManifestoWords: null,
        maxCandidatesPerPosition: null,
        customRules: [],
      }),
    },
    allowedPositions: { type: [String], default: [] },
    positions: { type: [PositionSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IElection>("Election", ElectionSchema);
