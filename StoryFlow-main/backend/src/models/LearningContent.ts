import mongoose, { Schema, type InferSchemaType, type HydratedDocument, type Types } from "mongoose";

const learningContentSchema = new Schema(
  {
    contentId: { type: Number, required: true, unique: true, index: true },
    theme: { type: String, required: true, index: true, trim: true },
    paragraphText: { type: String, required: true },
    difficultyLevel: { type: String, required: true },
    sourceId: { type: String, default: undefined, index: true },
    sourceTitle: { type: String, default: undefined },
    sourceAuthor: { type: String, default: undefined },
    licensed: { type: Boolean, default: false },
    chunkIndex: { type: Number, default: undefined },
  },
  {
    versionKey: false,
  },
);

export type LearningContent = InferSchemaType<typeof learningContentSchema> & {
  _id: Types.ObjectId;
};

export type LearningContentDocument = HydratedDocument<LearningContent>;

export const LearningContentModel =
  mongoose.models.LearningContent || mongoose.model("LearningContent", learningContentSchema);
