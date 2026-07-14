import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type WalletVerification = "pasted" | "verified" | "pending";

export interface IWallet extends Document {
  profileId: Types.ObjectId;
  address: string;
  chain: string;
  verification: WalletVerification;
  signature?: string;
  nonce?: string;
  verifiedAt?: Date;
  addedBy: Types.ObjectId;
  lastSyncedBlock?: number;
  lastSyncedAt?: Date;
  lastManualSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WalletSchema = new Schema<IWallet>(
  {
    profileId: { type: Schema.Types.ObjectId, ref: "Profile", required: true, index: true },
    address: { type: String, required: true, unique: true, lowercase: true, index: true },
    chain: { type: String, required: true, default: "robinhood" },
    verification: {
      type: String,
      enum: ["pasted", "verified", "pending"],
      required: true,
    },
    signature: { type: String },
    nonce: { type: String },
    verifiedAt: { type: Date },
    addedBy: { type: Schema.Types.ObjectId, ref: "Profile", required: true },
    lastSyncedBlock: { type: Number },
    lastSyncedAt: { type: Date },
    lastManualSyncAt: { type: Date },
  },
  { timestamps: true }
);

export const Wallet: Model<IWallet> =
  mongoose.models.Wallet ?? mongoose.model<IWallet>("Wallet", WalletSchema);
