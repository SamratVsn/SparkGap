import type { SparkCategory, Takeaway, UserProfile, UserStats } from '../types';
import { isDateKey, localDateKey } from './date';

export const STORAGE_KEYS = {
  profile: 'sparkgap_profile',
  stats: 'sparkgap_stats',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  role: '',
  interests: [],
};

const MAX_INTERESTS = 12;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is SparkCategory {
  return value === 'Watch' || value === 'Read' || value === 'Build';
}

function cleanString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota, disabled cookies).
    // The session keeps working in memory; nothing here should break the UI.
  }
}

function normalizeInterestList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const interests: string[] = [];

  for (const item of value) {
    if (typeof item !== 'string') continue;
    const interest = item.trim().replace(/\s+/g, ' ').slice(0, 40);
    const key = interest.toLowerCase();
    if (!interest || seen.has(key)) continue;
    seen.add(key);
    interests.push(interest);
    if (interests.length >= MAX_INTERESTS) break;
  }

  return interests;
}

export function normalizeProfile(value: unknown): UserProfile {
  if (!isRecord(value)) return { ...DEFAULT_PROFILE };
  return {
    name: cleanString(value.name, 80),
    role: cleanString(value.role, 120),
    interests: normalizeInterestList(value.interests),
  };
}

function normalizeTakeaway(value: unknown): Takeaway | null {
  if (!isRecord(value)) return null;

  const id = cleanString(value.id, 120);
  const title = cleanString(value.title, 180);
  const note = cleanString(value.note, 600);
  const category = value.category;
  const minutes = value.minutes;
  const completedAt = value.completedAt;

  if (!id || !title || !isCategory(category)) return null;
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }
  if (typeof completedAt !== 'string' || Number.isNaN(new Date(completedAt).getTime())) {
    return null;
  }

  return {
    id,
    category,
    title,
    minutes: Math.min(24 * 60, Math.max(1, Math.round(minutes))),
    note,
    completedAt,
  };
}

function normalizeTakeaways(value: unknown): Takeaway[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const takeaways: Takeaway[] = [];

  for (const item of value) {
    const takeaway = normalizeTakeaway(item);
    if (!takeaway || seen.has(takeaway.id)) continue;
    seen.add(takeaway.id);
    takeaways.push(takeaway);
  }

  return takeaways;
}

export function createDefaultStats(now: Date = new Date()): UserStats {
  return {
    streak: 0,
    lastCompletedDate: null,
    todayDate: localDateKey(now),
    todayMinutes: 0,
    takeaways: [],
  };
}

function normalizeStats(value: unknown, now: Date): UserStats {
  const fallback = createDefaultStats(now);
  if (!isRecord(value)) return fallback;

  const streakValue = value.streak;
  const streak =
    typeof streakValue === 'number' && Number.isFinite(streakValue) && streakValue > 0
      ? Math.floor(streakValue)
      : 0;

  const lastCompletedDate = isDateKey(value.lastCompletedDate)
    ? value.lastCompletedDate
    : null;

  const rawTodayDate = value.todayDate;
  const todayIsValid = isDateKey(rawTodayDate);
  const todayDate = isDateKey(rawTodayDate) ? rawTodayDate : fallback.todayDate;

  const minutesValue = value.todayMinutes;
  const todayMinutes =
    todayIsValid &&
    typeof minutesValue === 'number' &&
    Number.isFinite(minutesValue) &&
    minutesValue > 0
      ? Math.round(minutesValue)
      : 0;

  return {
    streak,
    lastCompletedDate,
    todayDate,
    todayMinutes,
    takeaways: normalizeTakeaways(value.takeaways),
  };
}

export function loadProfile(): UserProfile {
  return normalizeProfile(readJson(STORAGE_KEYS.profile));
}

export function saveProfile(profile: UserProfile): UserProfile {
  const normalized = normalizeProfile(profile);
  writeJson(STORAGE_KEYS.profile, normalized);
  return normalized;
}

export function loadStats(now: Date = new Date()): UserStats {
  const raw = readJson(STORAGE_KEYS.stats);
  if (raw === null) return createDefaultStats(now);

  const stats = normalizeStats(raw, now);
  const currentDate = localDateKey(now);

  if (stats.todayDate !== currentDate) {
    const reset: UserStats = {
      ...stats,
      todayDate: currentDate,
      todayMinutes: 0,
    };
    writeJson(STORAGE_KEYS.stats, reset);
    return reset;
  }

  return stats;
}

export function saveStats(stats: UserStats): void {
  writeJson(STORAGE_KEYS.stats, stats);
}

export function clearSparkGapData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.profile);
    window.localStorage.removeItem(STORAGE_KEYS.stats);
  } catch {
    // Nothing else to clean up if storage is unavailable.
  }
}
