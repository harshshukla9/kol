import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

/** One successful referral event — points scale 2^n (2, 4, 8, 16, …). */
export interface IReferral extends Document {
  referrerId: Types.ObjectId;
  refereeId: Types.ObjectId;
  /** Twitter id of the referee at the time of referral */
  refereeXId: string;
  /** Wallet address of the referee if known */
  refereeAddress?: string;
  /** 1-based index of this referral for the referrer (1 → 2pts, 2 → 4pts, …) */
  referralIndex: number;
  /** Points awarded to the referrer for this event (= 2^referralIndex) */
  pointsAwarded: number;
  createdAt: Date;
  updatedAt: Date;
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrerId: { type: Schema.Types.ObjectId, ref: "Profile", required: true, index: true },
    refereeId: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      unique: true,
      index: true,
    },
    refereeXId: { type: String, required: true, index: true },
    refereeAddress: { type: String, lowercase: true },
    referralIndex: { type: Number, required: true },
    pointsAwarded: { type: Number, required: true },
  },
  { timestamps: true }
);

ReferralSchema.index({ referrerId: 1, createdAt: -1 });

export const Referral: Model<IReferral> =
  mongoose.models.Referral ?? mongoose.model<IReferral>("Referral", ReferralSchema);
