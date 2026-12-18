import mongoose, { Schema, type InferSchemaType, type HydratedDocument, type Types } from "mongoose";

const userReminderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    pushToken: { type: String, default: undefined },
    email: { type: String, default: undefined },
    emailEnabled: { type: Boolean, required: true, default: false },
    preferredHour: { type: Number, required: true, default: 20 },
    updatedAt: { type: String, required: true },
  },
  {
    versionKey: false,
  },
);

export type UserReminder = InferSchemaType<typeof userReminderSchema> & {
  _id: Types.ObjectId;
};

export type UserReminderDocument = HydratedDocument<UserReminder>;

export const UserReminderModel = mongoose.models.UserReminder || mongoose.model("UserReminder", userReminderSchema);
