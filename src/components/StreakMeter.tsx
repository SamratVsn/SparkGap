import type { UserStats } from '../types';
import { getStreakWindow } from '../lib/stats';
import { cn } from '../lib/utils';

interface StreakMeterProps {
  stats: UserStats;
  now: Date;
}

export function StreakMeter({ stats, now }: StreakMeterProps) {
  const days = getStreakWindow(stats, now);
  const todayComplete = days[days.length - 1]?.active ?? false;
  const description = `${stats.streak} day${stats.streak === 1 ? '' : 's'} in a row. ${
    todayComplete ? 'Today is complete.' : 'Nothing logged today yet.'
  }`;

  return (
    <div className="flex items-center gap-3" title={description}>
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        Streak
      </span>

      <span
        className="flex h-4 items-center gap-[3px]"
        role="img"
        aria-label={`${description} Showing the last seven days.`}
      >
        {days.map((day) => (
          <span
            key={day.key}
            className={cn(
              'w-[3px] rounded-full transition-colors duration-300',
              day.active ? 'bg-accent' : day.isToday ? 'bg-accent/25' : 'bg-line',
              day.isToday ? 'h-4' : 'h-2.5',
            )}
          />
        ))}
      </span>

      <span className="font-mono text-[12px] tabular text-ink">
        {stats.streak}
        <span className="ml-px text-[10px] text-muted">d</span>
      </span>
    </div>
  );
}
