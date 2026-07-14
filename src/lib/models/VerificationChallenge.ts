import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IVerificationChallenge extends Document {
  profileId: Types.ObjectId;
  address: string;
  nonce: string;
  message: string;
  expiresAt: Date;
  createdAt: Date;
}

const VerificationChallengeSchema = new Schema<IVerificationChallenge>(
  {
    profileId: { type: Schema.Types.ObjectId, ref: "Profile", required: true },
    address: { type: String, required: true, lowercase: true },
    nonce: { type: String, required: true, unique: true },
    message: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const VerificationChallenge: Model<IVerificationChallenge> =
  mongoose.models.VerificationChallenge ??
  mongoose.model<IVerificationChallenge>("VerificationChallenge", VerificationChallengeSchema);
