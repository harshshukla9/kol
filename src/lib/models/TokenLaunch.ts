import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITokenLaunch extends Document {
  tokenAddress: string;
  pairAddress: string;
  poolAddress?: string;
  launchSource: "noxa" | "v2" | "hood" | "unknown";
  launchedAt: Date;
  blockNumber: number;
  createdAt: Date;
}

const TokenLaunchSchema = new Schema<ITokenLaunch>(
  {
    tokenAddress: { type: String, required: true, unique: true, lowercase: true },
    pairAddress: { type: String, required: true, lowercase: true },
    poolAddress: { type: String, lowercase: true },
    launchSource: {
      type: String,
      enum: ["noxa", "v2", "hood", "unknown"],
      default: "unknown",
    },
    launchedAt: { type: Date, required: true },
    blockNumber: { type: Number, required: true },
  },
  { timestamps: true }
);

export const TokenLaunch: Model<ITokenLaunch> =
  mongoose.models.TokenLaunch ??
  mongoose.model<ITokenLaunch>("TokenLaunch", TokenLaunchSchema);
