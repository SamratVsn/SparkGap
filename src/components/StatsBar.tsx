import type { UserStats } from '../types';
import { formatMinutes } from '../lib/date';
import { totalTakeawayMinutes } from '../lib/stats';

interface StatsBarProps {
  stats: UserStats;
}

function Stat({
  label,
  value,
  unit,
  detail,
}: {
  label: string;
  value: string | number;
  unit?: string;
  detail: string;
}) {
  return (
    <div className="px-3 py-5 sm:px-5">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 font-mono text-[22px] leading-none tabular tracking-[-0.03em] text-ink">
        {value}
        {unit ? (
          <span className="ml-1 text-[10px] uppercase tracking-[0.08em] text-muted">{unit}</span>
        ) : null}
      </p>
      <p className="mt-2 text-[10.5px] leading-4 text-muted/70">{detail}</p>
    </div>
  );
}

export function StatsBar({ stats }: StatsBarProps) {
  const totalMinutes = totalTakeawayMinutes(stats);

  return (
    <section aria-label="Your progress" className="mt-16 border-y border-line">
      <div className="grid grid-cols-3 divide-x divide-line">
        <Stat
          label="Today"
          value={stats.todayMinutes}
          unit="min"
          detail="reclaimed today"
        />
        <Stat
          label="Reclaimed"
          value={formatMinutes(totalMinutes)}
          detail="all time"
        />
        <Stat
          label="Takeaways"
          value={stats.takeaways.length}
          detail="saved to your log"
        />
      </div>
    </section>
  );
}
