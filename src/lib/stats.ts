import type { SparkCategory, Takeaway, UserStats } from '../types';
import { addDays, dateFromKey, localDateKey, yesterdayKey } from './date';

export interface CompletionInput {
  id: string;
  category: SparkCategory;
  title: string;
  minutes: number;
  note: string;
}

export interface CompletionOutcome {
  stats: UserStats;
  duplicate: boolean;
  streakIncreased: boolean;
}

/**
 * The single source of truth for recording a completed spark.
 * It performs the daily rollover and streak transition atomically,
 * and rejects a completion whose spark id is already in the log.
 */
export function recordCompletion(
  stats: UserStats,
  input: CompletionInput,
  now: Date = new Date(),
): CompletionOutcome {
  if (stats.takeaways.some((takeaway) => takeaway.id === input.id)) {
    return { stats, duplicate: true, streakIncreased: false };
  }

  const today = localDateKey(now);
  const yesterday = yesterdayKey(now);
  const base: UserStats =
    stats.todayDate === today
      ? stats
      : { ...stats, todayDate: today, todayMinutes: 0 };

  const minutes = Math.min(24 * 60, Math.max(1, Math.round(input.minutes)));
  let streak = base.streak;
  let streakIncreased = false;

  if (base.lastCompletedDate === today) {
    // Already counted today — a second takeaway must not extend the streak.
    streak = Math.max(1, base.streak);
  } else if (base.lastCompletedDate === yesterday) {
    streak = Math.max(1, base.streak + 1);
    streakIncreased = true;
  } else {
    streak = 1;
    streakIncreased = true;
  }

  const takeaway: Takeaway = {
    id: input.id,
    category: input.category,
    title: input.title,
    minutes,
    note: input.note,
    completedAt: now.toISOString(),
  };

  return {
    stats: {
      ...base,
      streak,
      lastCompletedDate: today,
      todayDate: today,
      todayMinutes: base.todayMinutes + minutes,
      takeaways: [takeaway, ...base.takeaways],
    },
    duplicate: false,
    streakIncreased,
  };
}

export interface StreakDay {
  key: string;
  active: boolean;
  isToday: boolean;
}

/**
 * Returns the last seven local calendar days, oldest first.
 * Active days are derived from the stored streak and its anchor date.
 */
export function getStreakWindow(stats: UserStats, now: Date = new Date()): StreakDay[] {
  const activeKeys = new Set<string>();

  if (stats.streak > 0 && stats.lastCompletedDate) {
    let cursor = dateFromKey(stats.lastCompletedDate);
    const length = Math.min(stats.streak, 366);
    for (let index = 0; index < length; index += 1) {
      activeKeys.add(localDateKey(cursor));
      cursor = addDays(cursor, -1);
    }
  }

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(now, index - 6);
    const key = localDateKey(date);
    return {
      key,
      active: activeKeys.has(key),
      isToday: index === 6,
    };
  });
}

export function totalTakeawayMinutes(stats: UserStats): number {
  return stats.takeaways.reduce((total, takeaway) => total + takeaway.minutes, 0);
}

export function hasCompletedToday(stats: UserStats, now: Date = new Date()): boolean {
  return stats.lastCompletedDate === localDateKey(now);
}
