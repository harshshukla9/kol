import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IPosition extends Document {
  walletId: Types.ObjectId;
  tokenMint: string;
  tokenSymbol: string;
  avgEntryPrice: number;
  currentBalance: number;
  realizedPnlUsd: number;
  unrealizedPnlUsd: number;
  firstBuyAt: Date;
  isSniped: boolean;
  tokenLaunchAt?: Date;
  status: "open" | "closed";
  updatedAt: Date;
}

const PositionSchema = new Schema<IPosition>(
  {
    walletId: { type: Schema.Types.ObjectId, ref: "Wallet", required: true, index: true },
    tokenMint: { type: String, required: true, lowercase: true },
    tokenSymbol: { type: String, required: true },
    avgEntryPrice: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    realizedPnlUsd: { type: Number, default: 0 },
    unrealizedPnlUsd: { type: Number, default: 0 },
    firstBuyAt: { type: Date, required: true },
    isSniped: { type: Boolean, default: false },
    tokenLaunchAt: { type: Date },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

PositionSchema.index({ walletId: 1, tokenMint: 1 }, { unique: true });

export const Position: Model<IPosition> =
  mongoose.models.Position ?? mongoose.model<IPosition>("Position", PositionSchema);
