export function todayUtcDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function sanitizeTimezoneOffset(offsetMinutes: number | null | undefined): number {
  if (!Number.isFinite(offsetMinutes)) {
    return new Date().getTimezoneOffset();
  }

  return Math.max(-14 * 60, Math.min(14 * 60, Math.trunc(offsetMinutes as number)));
}

export function dateFromTimezoneOffset(offsetMinutes: number, now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - offsetMinutes * 60_000);
  return shifted.toISOString().slice(0, 10);
}

export function addDays(dateString: string, days: number): string {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isoWeekKey(dateString: string): { year: number; week: number } {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNumber = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNumber + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const diff = target.getTime() - firstThursday.getTime();
  const week = 1 + Math.round(diff / (7 * 24 * 3600 * 1000));
  return { year: target.getUTCFullYear(), week };
}

export function monthKey(dateString: string): string {
  return dateString.slice(0, 7);
}
