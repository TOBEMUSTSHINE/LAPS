import mongoose, { Schema, Document } from "mongoose";

export interface IBallot extends Document {
  election: mongoose.Types.ObjectId;
  voter: mongoose.Types.ObjectId;
  candidate: mongoose.Types.ObjectId;
  position: string;
  createdAt: Date;
  updatedAt: Date;
}

const BallotSchema = new Schema(
  {
    election: {
      type: Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    voter: { type: Schema.Types.ObjectId, ref: "user", required: true },
    candidate: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    position: { type: String, required: true },
  },
  { timestamps: true },
);

BallotSchema.index({ election: 1, voter: 1, position: 1 }, { unique: true });

export default mongoose.model<IBallot>("Ballot", BallotSchema);
