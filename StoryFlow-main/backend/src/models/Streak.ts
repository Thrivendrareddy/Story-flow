import mongoose, { Schema, type InferSchemaType, type HydratedDocument, type Types } from "mongoose";

const streakSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    currentStreak: { type: Number, required: true, default: 0 },
    longestStreak: { type: Number, required: true, default: 0 },
    lastActiveDate: { type: String, default: undefined },
  },
  {
    versionKey: false,
  },
);

export type Streak = InferSchemaType<typeof streakSchema> & {
  _id: Types.ObjectId;
};

export type StreakDocument = HydratedDocument<Streak>;

export const StreakModel = mongoose.models.Streak || mongoose.model("Streak", streakSchema);
