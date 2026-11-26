import mongoose, { Schema, Document } from "mongoose";

export interface IDuesQrScan extends Document {
  ip: string;
  userAgent?: string;
  user?: mongoose.Types.ObjectId | null;
  path: string;
  referrer?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DuesQrScanSchema = new Schema(
  {
    ip: { type: String, required: true, index: true },
    userAgent: { type: String },
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      default: null,
      index: true,
    },
    path: { type: String, default: "/pay" },
    referrer: { type: String },
  },
  { timestamps: true },
);

DuesQrScanSchema.index({ createdAt: -1 });

export default mongoose.model<IDuesQrScan>("DuesQrScan", DuesQrScanSchema);
