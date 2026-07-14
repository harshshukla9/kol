import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IProfile extends Document {
  xId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio?: string;
  /** Unique shareable referral code */
  referralCode: string;
  /** Primary wallet address linked for referral identity (optional until attached) */
  referralAddress?: string;
  /** Cumulative referral points (2 + 4 + 8 + …) */
  referralPoints: number;
  /** Successful referrals counted */
  referralCount: number;
  /** Profile that referred this user (set once) */
  referredBy?: Types.ObjectId;
  referredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProfileSchema = new Schema<IProfile>(
  {
    xId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, unique: true, index: true },
    displayName: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
    bio: { type: String },
    referralCode: { type: String, unique: true, sparse: true, index: true },
    referralAddress: { type: String, lowercase: true, index: true },
    referralPoints: { type: Number, default: 0, index: true },
    referralCount: { type: Number, default: 0 },
    referredBy: { type: Schema.Types.ObjectId, ref: "Profile", index: true },
    referredAt: { type: Date },
  },
  { timestamps: true }
);

export const Profile: Model<IProfile> =
  mongoose.models.Profile ?? mongoose.model<IProfile>("Profile", ProfileSchema);
