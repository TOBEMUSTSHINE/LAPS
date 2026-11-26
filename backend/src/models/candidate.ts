import mongoose, { Schema, Document } from "mongoose";

export interface ICandidate extends Document {
  election: mongoose.Types.ObjectId;
  user?: mongoose.Types.ObjectId;
  name: string;
  position: string;
  manifesto?: string;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema(
  {
    election: {
      type: Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      index: true,
    },
    user: { type: Schema.Types.ObjectId, ref: "user" },
    name: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    manifesto: { type: String },
    photoUrl: { type: String },
  },
  { timestamps: true },
);

CandidateSchema.index(
  { election: 1, user: 1 },
  { unique: true, partialFilterExpression: { user: { $type: "objectId" } } },
);

export default mongoose.model<ICandidate>("Candidate", CandidateSchema);
