import { connectToDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { app } from "./app.js";

async function bootstrap() {
  await connectToDatabase();

  app.listen(env.port, () => {
    console.log(`StoryFlow MERN backend listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start StoryFlow MERN backend", error);
  process.exit(1);
});
