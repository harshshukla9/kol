import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IProfile extends Document {
  xId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio?: string;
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
  },
  { timestamps: true }
);

export const Profile: Model<IProfile> =
  mongoose.models.Profile ?? mongoose.model<IProfile>("Profile", ProfileSchema);
