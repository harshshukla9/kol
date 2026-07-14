import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IPnlSnapshot extends Document {
  profileId: Types.ObjectId;
  totalRealizedPnlUsd: number;
  totalUnrealizedPnlUsd: number;
  winRatePct: number;
  tokensTraded: number;
  snipedCount: number;
  bestTradeUsd: number;
  worstTradeUsd: number;
  pnlHistory: { date: string; realizedPnlUsd: number }[];
  computedAt: Date;
}

const PnlSnapshotSchema = new Schema<IPnlSnapshot>(
  {
    profileId: { type: Schema.Types.ObjectId, ref: "Profile", required: true, unique: true },
    totalRealizedPnlUsd: { type: Number, default: 0 },
    totalUnrealizedPnlUsd: { type: Number, default: 0 },
    winRatePct: { type: Number, default: 0 },
    tokensTraded: { type: Number, default: 0 },
    snipedCount: { type: Number, default: 0 },
    bestTradeUsd: { type: Number, default: 0 },
    worstTradeUsd: { type: Number, default: 0 },
    pnlHistory: [
      {
        date: { type: String, required: true },
        realizedPnlUsd: { type: Number, required: true },
      },
    ],
    computedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const PnlSnapshot: Model<IPnlSnapshot> =
  mongoose.models.PnlSnapshot ??
  mongoose.model<IPnlSnapshot>("PnlSnapshot", PnlSnapshotSchema);
