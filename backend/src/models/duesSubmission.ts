import mongoose, { Schema, Document } from "mongoose";

export interface IDuesSubmission extends Document {
  user: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  receiptUrl: string;
  bankName?: string;
  reference?: string;
  academicSession?: string;
  status: "pending" | "verified" | "rejected";
  reviewedBy?: mongoose.Types.ObjectId;
  reviewNote?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DuesSubmissionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "NGN" },
    receiptUrl: { type: String, required: true },
    bankName: { type: String },
    reference: { type: String },
    academicSession: { type: String },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "user" },
    reviewNote: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model<IDuesSubmission>(
  "DuesSubmission",
  DuesSubmissionSchema,
);
