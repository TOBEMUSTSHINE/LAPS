import mongoose, { Schema, Document } from "mongoose";

export interface IElectionFeed extends Document {
  election: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

const ElectionFeedSchema = new Schema(
  {
    election: {
      type: Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      index: true,
    },
    author: { type: Schema.Types.ObjectId, ref: "user", required: true },
    body: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IElectionFeed>(
  "ElectionFeed",
  ElectionFeedSchema,
);
