import mongoose, { Schema, Document } from "mongoose";

export interface IChatBlock extends Document {
  blocker: mongoose.Types.ObjectId;
  blocked: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ChatBlockSchema = new Schema(
  {
    blocker: { type: Schema.Types.ObjectId, ref: "user", required: true },
    blocked: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true },
);

ChatBlockSchema.index({ blocker: 1, blocked: 1 }, { unique: true });

export default mongoose.model<IChatBlock>("ChatBlock", ChatBlockSchema);
