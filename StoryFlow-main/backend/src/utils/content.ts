import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { LearningContentModel } from "../models/LearningContent.js";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const fallbackContentPath = path.resolve(moduleDir, "../../../frontend/data/learning_content.json");

const TOPIC_THEME_KEYWORDS: Array<{ theme: string; keywords: string[] }> = [
  { theme: "family", keywords: ["family", "parent", "mother", "father", "home"] },
  { theme: "friendship", keywords: ["friend", "friendship", "bond", "circle"] },
  { theme: "courage", keywords: ["confidence", "courage", "brave", "fear", "interview"] },
  { theme: "communication", keywords: ["communication", "speak", "conversation", "talk", "listen"] },
  { theme: "leadership", keywords: ["lead", "leadership", "team", "influence"] },
  { theme: "respect", keywords: ["respect", "boundary", "boundaries", "dignity"] },
  { theme: "kindness", keywords: ["kind", "kindness", "care", "compassion"] },
  { theme: "responsibility", keywords: ["responsibility", "accountability", "duty"] },
  { theme: "critical_thinking", keywords: ["thinking", "decision", "clarity", "judgment"] },
  { theme: "personal_growth", keywords: ["growth", "habit", "focus", "discipline", "success"] },
  { theme: "emotional_intelligence", keywords: ["calm", "emotion", "stress", "overthinking", "mind"] },
];

export type StoredLearningContent = {
  contentId: number;
  theme: string;
  paragraphText: string;
  difficultyLevel: string;
  sourceId?: string;
  sourceTitle?: string;
  sourceAuthor?: string;
  licensed?: boolean;
  chunkIndex?: number;
};

type RawLearningContent = {
  content_id: number;
  theme: string;
  paragraph_text: string;
  difficulty_level: string;
  source_id?: string;
  source_title?: string;
  source_author?: string;
  licensed?: boolean;
  chunk_index?: number;
};

let fallbackCache: StoredLearningContent[] | null = null;

function normalizeTheme(value: string): string {
  return value.trim().toLowerCase();
}

function titleCase(value: string): string {
  return value
    .replace(/_/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

function scoreRow(row: StoredLearningContent, tokens: string[]): number {
  const haystack = `${row.theme} ${row.paragraphText}`.toLowerCase();
  let score = 0;

  for (const token of tokens) {
    if (row.theme.toLowerCase().includes(token)) {
      score += 4;
    }
    if (haystack.includes(token)) {
      score += 1;
    }
  }

  return score;
}

export function hashSeed(seed: string): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export async function loadFallbackLearningContent(): Promise<StoredLearningContent[]> {
  if (fallbackCache) {
    return fallbackCache;
  }

  const file = await readFile(fallbackContentPath, "utf8");
  const parsed = JSON.parse(file) as RawLearningContent[];
  fallbackCache = parsed.map((row) => ({
    contentId: row.content_id,
    theme: row.theme,
    paragraphText: row.paragraph_text,
    difficultyLevel: row.difficulty_level,
    sourceId: row.source_id,
    sourceTitle: row.source_title,
    sourceAuthor: row.source_author,
    licensed: row.licensed,
    chunkIndex: row.chunk_index,
  }));
  return fallbackCache;
}

export async function loadLearningContent(): Promise<StoredLearningContent[]> {
  const rows = await LearningContentModel.find().sort({ contentId: 1 }).lean().exec();
  if (rows.length) {
    return rows.map((row) => ({
      contentId: row.contentId,
      theme: row.theme,
      paragraphText: row.paragraphText,
      difficultyLevel: row.difficultyLevel,
      sourceId: row.sourceId,
      sourceTitle: row.sourceTitle,
      sourceAuthor: row.sourceAuthor,
      licensed: row.licensed,
      chunkIndex: row.chunkIndex,
    }));
  }

  return await loadFallbackLearningContent();
}

export function getAvailableThemes(rows: StoredLearningContent[]): string[] {
  return Array.from(new Set(rows.map((row) => row.theme).filter(Boolean))).sort((left, right) =>
    left.localeCompare(right),
  );
}

export function pickRowsForTheme(
  rows: StoredLearningContent[],
  theme: string,
  count: number,
  seed: string,
): StoredLearningContent[] {
  const themeRows = rows.filter((row) => row.theme === theme).sort((left, right) => left.contentId - right.contentId);
  if (!themeRows.length) {
    return [];
  }

  const safeCount = Math.max(1, Math.min(count, themeRows.length));
  const offset = hashSeed(`${seed}:${theme}`) % themeRows.length;
  const selected: StoredLearningContent[] = [];

  for (let index = 0; index < safeCount; index += 1) {
    const row = themeRows[(offset + index) % themeRows.length];
    if (row) {
      selected.push(row);
    }
  }

  return selected;
}

export function pickThemeForDaily(
  rows: StoredLearningContent[],
  userId: string,
  targetDate: string,
  seed: string,
  avoidThemes: string[] = [],
): string {
  const themes = getAvailableThemes(rows);
  const avoidSet = new Set(avoidThemes.map(normalizeTheme).filter(Boolean));
  const availableThemes =
    avoidSet.size > 0 && avoidSet.size < themes.length
      ? themes.filter((theme) => !avoidSet.has(normalizeTheme(theme)))
      : themes;
  const pool = availableThemes.length ? availableThemes : themes;

  return pool[hashSeed(`${userId}:${targetDate}:${seed}:theme`) % pool.length] ?? themes[0] ?? "personal_growth";
}

export function pickThemeForTopic(topic: string, availableThemes: string[]): string {
  const normalized = topic.trim().toLowerCase();
  const exact = availableThemes.find((theme) => normalizeTheme(theme) === normalized);
  if (exact) {
    return exact;
  }

  for (const entry of TOPIC_THEME_KEYWORDS) {
    if (entry.keywords.some((keyword) => normalized.includes(keyword))) {
      const match = availableThemes.find((theme) => normalizeTheme(theme) === entry.theme);
      if (match) {
        return match;
      }
    }
  }

  return availableThemes[hashSeed(`topic:${normalized}`) % availableThemes.length] ?? availableThemes[0] ?? "personal_growth";
}

export function toApiContent(rows: StoredLearningContent[]) {
  return rows.map((row) => ({
    content_id: row.contentId,
    theme: row.theme,
    paragraph_text: row.paragraphText,
    difficulty_level: row.difficultyLevel,
    source_id: row.sourceId,
    source_title: row.sourceTitle,
    source_author: row.sourceAuthor,
    licensed: row.licensed,
    chunk_index: row.chunkIndex,
  }));
}

export async function searchContent(query: string, limit: number) {
  const rows = await loadLearningContent();
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .filter(Boolean);

  return rows
    .map((row) => ({
      row,
      score: scoreRow(row, tokens),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.row.contentId - right.row.contentId)
    .slice(0, Math.max(1, Math.min(limit, 12)))
    .map((entry) => ({
      source_id: entry.row.sourceId ?? `storyflow-${entry.row.theme}`,
      source_title: entry.row.sourceTitle ?? `StoryFlow ${titleCase(entry.row.theme)}`,
      source_author: entry.row.sourceAuthor,
      theme: entry.row.theme,
      page_number: typeof entry.row.chunkIndex === "number" ? entry.row.chunkIndex + 1 : 1,
      snippet: entry.row.paragraphText.slice(0, 220),
      score: entry.score,
    }));
}

export function uniqueSources(
  matches: Array<{ source_id: string; source_title: string; source_author?: string; theme: string }>,
) {
  const bySource = new Map<string, { source_id: string; source_title: string; source_author?: string; theme: string }>();

  for (const match of matches) {
    if (!bySource.has(match.source_id)) {
      bySource.set(match.source_id, {
        source_id: match.source_id,
        source_title: match.source_title,
        source_author: match.source_author,
        theme: match.theme,
      });
    }
  }

  return Array.from(bySource.values());
}

export function asTopicResponseItems(
  topic: string,
  rows: StoredLearningContent[],
  count: number,
  idSeed: string,
) {
  const contentBase = 950_000 + (hashSeed(idSeed) % 100_000);
  return rows.slice(0, count).map((row, index) => ({
    content_id: contentBase + index,
    theme: topic,
    paragraph_text: row.paragraphText,
    difficulty_level: row.difficultyLevel,
  }));
}
