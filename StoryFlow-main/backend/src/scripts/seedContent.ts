import mongoose from "mongoose";

import { connectToDatabase } from "../config/database.js";
import { LearningContentModel } from "../models/LearningContent.js";
import { loadFallbackLearningContent } from "../utils/content.js";

async function seed() {
  await connectToDatabase();
  const rows = await loadFallbackLearningContent();

  const operations = rows.map((row) => ({
    updateOne: {
      filter: { contentId: row.contentId },
      update: {
        $set: {
          theme: row.theme,
          paragraphText: row.paragraphText,
          difficultyLevel: row.difficultyLevel,
          sourceId: row.sourceId,
          sourceTitle: row.sourceTitle,
          sourceAuthor: row.sourceAuthor,
          licensed: row.licensed ?? false,
          chunkIndex: row.chunkIndex,
        },
      },
      upsert: true,
    },
  }));

  const result = await LearningContentModel.bulkWrite(operations, { ordered: false });
  console.log(
    `Seeded learning content. matched=${result.matchedCount} modified=${result.modifiedCount} upserted=${result.upsertedCount}`,
  );
}

seed()
  .catch((error) => {
    console.error("Failed to seed learning content", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
