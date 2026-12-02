import mongoose, { Schema, Document, Types } from "mongoose";

export const COMPLAINT_CATEGORIES = [
  "academics",
  "welfare",
  "facilities",
  "leadership",
  "harassment",
  "other",
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export const COMPLAINT_STATUSES = [
  "new",
  "reviewing",
  "resolved",
  "dismissed",
] as const;

export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export interface IComplaint extends Document {
  /** Internal only — never returned to admin/superadmin clients */
  submittedBy: Types.ObjectId;
  category: ComplaintCategory;
  subject?: string;
  message: string;
  status: ComplaintStatus;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema(
  {
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      select: false,
    },
    category: {
      type: String,
      enum: COMPLAINT_CATEGORIES,
      required: true,
    },
    subject: { type: String, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: "new",
    },
    adminNote: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

ComplaintSchema.index({ createdAt: -1 });
ComplaintSchema.index({ status: 1, createdAt: -1 });
ComplaintSchema.index({ submittedBy: 1, createdAt: -1 });

export default mongoose.model<IComplaint>("Complaint", ComplaintSchema);
