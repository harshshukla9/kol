import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface TokenLeg {
  mint: string;
  symbol: string;
  amount: number;
  priceUsd: number;
}

export interface ITransaction extends Document {
  walletId: Types.ObjectId;
  txHash: string;
  blockNumber: number;
  blockTime: Date;
  tokenIn: TokenLeg;
  tokenOut: TokenLeg;
  type: "buy" | "sell";
  createdAt: Date;
}

const TokenLegSchema = new Schema(
  {
    mint: { type: String, required: true },
    symbol: { type: String, required: true },
    amount: { type: Number, required: true },
    priceUsd: { type: Number, required: true },
  },
  { _id: false }
);

const TransactionSchema = new Schema<ITransaction>(
  {
    walletId: { type: Schema.Types.ObjectId, ref: "Wallet", required: true, index: true },
    txHash: { type: String, required: true },
    blockNumber: { type: Number, required: true },
    blockTime: { type: Date, required: true, index: true },
    tokenIn: { type: TokenLegSchema, required: true },
    tokenOut: { type: TokenLegSchema, required: true },
    type: { type: String, enum: ["buy", "sell"], required: true },
  },
  { timestamps: true }
);

TransactionSchema.index({ walletId: 1, txHash: 1 }, { unique: true });
TransactionSchema.index({ walletId: 1, blockTime: -1 });

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction ??
  mongoose.model<ITransaction>("Transaction", TransactionSchema);
