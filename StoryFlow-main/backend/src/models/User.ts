import mongoose, { Schema, type InferSchemaType, type HydratedDocument, type Types } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    createdAt: { type: String, required: true },
    emailVerified: { type: Boolean, default: false },
    timezone: { type: String, default: undefined },
    tokenVersion: { type: Number, default: 0 },
    refreshTokenId: { type: String, default: undefined },
    passwordResetVersion: { type: Number, default: 0 },
  },
  {
    versionKey: false,
  },
);

export type User = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId;
};

export type UserDocument = HydratedDocument<User>;

export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
