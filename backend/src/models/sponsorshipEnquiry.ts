import mongoose, { Schema, Document } from "mongoose";

export interface ISponsorshipEnquiry extends Document {
  name: string;
  email: string;
  organization?: string;
  phone?: string;
  packageInterest?: string;
  message: string;
  status: "new" | "reviewing" | "accepted" | "declined";
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SponsorshipEnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    organization: { type: String },
    phone: { type: String },
    packageInterest: { type: String },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "reviewing", "accepted", "declined"],
      default: "new",
    },
    adminNote: { type: String },
  },
  { timestamps: true },
);

export default mongoose.model<ISponsorshipEnquiry>(
  "SponsorshipEnquiry",
  SponsorshipEnquirySchema,
);
