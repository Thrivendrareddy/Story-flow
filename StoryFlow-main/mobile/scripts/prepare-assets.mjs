import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mobileDir = resolve(here, "..");
const repoDir = resolve(mobileDir, "..");
const sources = [
  ["frontend/public/icons/icon-512.png", "resources/icon.png"],
  ["frontend/public/icons/icon-192.png", "resources/icon-foreground.png"],
  ["frontend/public/icons/icon-512.png", "resources/splash.png"],
];

for (const [fromRel, toRel] of sources) {
  const from = resolve(repoDir, fromRel);
  const to = resolve(mobileDir, toRel);
  if (!existsSync(from)) {
    throw new Error(`Missing source asset: ${from}`);
  }
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

console.log("Copied StoryFlow web icons into mobile/resources");
