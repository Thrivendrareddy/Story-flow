import { Types } from "mongoose";

import { StreakModel } from "../models/Streak.js";
import { UserProgressModel } from "../models/UserProgress.js";
import { addDays, isoWeekKey, monthKey, todayUtcDateString } from "./date.js";

function toLabelDay(dateString: string): string {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  return date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

export async function markReadAndUpdateStreak(args: {
  userId: string;
  contentId: number;
  targetDate: string;
  completionStatus: boolean;
  wordsRead?: number;
  secondsSpent?: number;
}) {
  const userObjectId = new Types.ObjectId(args.userId);
  const safeWordsRead = typeof args.wordsRead === "number" ? Math.max(0, Math.floor(args.wordsRead)) : undefined;
  const safeSecondsSpent =
    typeof args.secondsSpent === "number" ? Math.max(0, Math.floor(args.secondsSpent)) : undefined;

  await UserProgressModel.findOneAndUpdate(
    {
      userId: userObjectId,
      contentId: args.contentId,
      dateRead: args.targetDate,
    },
    {
      $set: {
        completionStatus: args.completionStatus,
        wordsRead: safeWordsRead,
        secondsSpent: safeSecondsSpent,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  ).exec();

  const existingStreak = await StreakModel.findOne({ userId: userObjectId }).exec();
  if (!existingStreak) {
    return await StreakModel.create({
      userId: userObjectId,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: args.targetDate,
    });
  }

  const yesterday = addDays(args.targetDate, -1);
  let currentStreak = existingStreak.currentStreak;

  if (existingStreak.lastActiveDate === args.targetDate) {
    currentStreak = existingStreak.currentStreak;
  } else if (existingStreak.lastActiveDate === yesterday) {
    currentStreak = existingStreak.currentStreak + 1;
  } else {
    currentStreak = 1;
  }

  existingStreak.currentStreak = currentStreak;
  existingStreak.longestStreak = Math.max(existingStreak.longestStreak, currentStreak);
  existingStreak.lastActiveDate = args.targetDate;
  await existingStreak.save();
  return existingStreak;
}

export async function buildProgressSummary(userId: string) {
  const userObjectId = new Types.ObjectId(userId);
  const allRows = await UserProgressModel.find({ userId: userObjectId }).lean().exec();
  const completedRows = allRows.filter((row) => row.completionStatus);
  const streak = (await StreakModel.findOne({ userId: userObjectId }).lean().exec()) as {
    currentStreak: number;
    longestStreak: number;
    lastActiveDate?: string;
  } | null;

  return {
    totalParagraphsRead: completedRows.length,
    totalWordsRead: completedRows.reduce((sum, row) => sum + (row.wordsRead ?? 0), 0),
    totalReadingSeconds: completedRows.reduce((sum, row) => sum + (row.secondsSpent ?? 0), 0),
    completionRate: allRows.length > 0 ? completedRows.length / allRows.length : 0,
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
    lastActiveDate: streak?.lastActiveDate,
  };
}

export async function buildDailyActivity(userId: string, days: number) {
  const userObjectId = new Types.ObjectId(userId);
  const safeDays = Math.max(1, Math.min(365, Math.floor(days)));
  const today = todayUtcDateString();
  const startDate = addDays(today, -(safeDays - 1));
  const rows = await UserProgressModel.find({
    userId: userObjectId,
    dateRead: {
      $gte: startDate,
      $lte: today,
    },
  })
    .lean()
    .exec();

  const countsByDate = new Map<string, number>();

  for (const row of rows) {
    if (!row.completionStatus || row.dateRead < startDate) {
      continue;
    }
    countsByDate.set(row.dateRead, (countsByDate.get(row.dateRead) ?? 0) + 1);
  }

  const points: Array<{ date: string; count: number }> = [];
  for (let index = 0; index < safeDays; index += 1) {
    const date = addDays(startDate, index);
    points.push({
      date,
      count: countsByDate.get(date) ?? 0,
    });
  }

  return points;
}

export async function buildAnalyticsOverview(userId: string) {
  const userObjectId = new Types.ObjectId(userId);
  const today = todayUtcDateString();
  const startDate = addDays(today, -180);
  const rows = await UserProgressModel.find({
    userId: userObjectId,
    dateRead: {
      $gte: startDate,
      $lte: today,
    },
  })
    .lean()
    .exec();

  const completedRows = rows.filter((row) => row.completionStatus);
  const dayCounts = new Map<string, number>();
  const weekCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();

  for (const row of completedRows) {
    dayCounts.set(row.dateRead, (dayCounts.get(row.dateRead) ?? 0) + 1);

    const week = isoWeekKey(row.dateRead);
    const weekKey = `${week.year}-W${String(week.week).padStart(2, "0")}`;
    weekCounts.set(weekKey, (weekCounts.get(weekKey) ?? 0) + 1);

    const month = monthKey(row.dateRead);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
  }

  const dailyActivity = [];
  for (let index = 6; index >= 0; index -= 1) {
    const date = addDays(today, -index);
    dailyActivity.push({
      label: toLabelDay(date),
      value: dayCounts.get(date) ?? 0,
    });
  }

  const weeklyActivity = [];
  for (let index = 7; index >= 0; index -= 1) {
    const date = addDays(today, -(index * 7));
    const week = isoWeekKey(date);
    const weekKey = `${week.year}-W${String(week.week).padStart(2, "0")}`;
    weeklyActivity.push({
      label: `W${String(week.week).padStart(2, "0")}`,
      value: weekCounts.get(weekKey) ?? 0,
    });
  }

  const monthlyActivity = [];
  const monthCursor = new Date(`${today.slice(0, 7)}-01T00:00:00.000Z`);
  for (let index = 5; index >= 0; index -= 1) {
    const current = new Date(monthCursor);
    current.setUTCMonth(monthCursor.getUTCMonth() - index);
    const key = `${current.getUTCFullYear()}-${String(current.getUTCMonth() + 1).padStart(2, "0")}`;
    monthlyActivity.push({
      label: key.slice(5),
      value: monthCounts.get(key) ?? 0,
    });
  }

  return {
    dailyActivity,
    weeklyActivity,
    monthlyActivity,
    totalParagraphsRead: completedRows.length,
    totalWordsRead: completedRows.reduce((sum, row) => sum + (row.wordsRead ?? 0), 0),
    totalReadingSeconds: completedRows.reduce((sum, row) => sum + (row.secondsSpent ?? 0), 0),
    completionRate: rows.length > 0 ? completedRows.length / rows.length : 0,
  };
}
