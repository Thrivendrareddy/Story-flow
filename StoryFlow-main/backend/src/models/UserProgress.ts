import mongoose, { Schema, type InferSchemaType, type HydratedDocument, type Types } from "mongoose";

const userProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentId: { type: Number, required: true },
    dateRead: { type: String, required: true, index: true },
    completionStatus: { type: Boolean, required: true, default: true, index: true },
    wordsRead: { type: Number, default: undefined },
    secondsSpent: { type: Number, default: undefined },
  },
  {
    versionKey: false,
  },
);

userProgressSchema.index({ userId: 1, contentId: 1, dateRead: 1 }, { unique: true });
userProgressSchema.index({ userId: 1, dateRead: 1 });
userProgressSchema.index({ userId: 1, completionStatus: 1 });

export type UserProgress = InferSchemaType<typeof userProgressSchema> & {
  _id: Types.ObjectId;
};

export type UserProgressDocument = HydratedDocument<UserProgress>;

export const UserProgressModel = mongoose.models.UserProgress || mongoose.model("UserProgress", userProgressSchema);
