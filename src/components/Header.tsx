import { Settings2 } from 'lucide-react';
import type { UserProfile, UserStats } from '../types';
import { firstName } from '../lib/date';
import { cn } from '../lib/utils';
import { SparkMark } from './SparkMark';

interface HeaderProps {
  profile: UserProfile | null;
  stats: UserStats;
  onOpenSettings?: () => void;
}

export function Header({ profile, stats, onOpenSettings }: HeaderProps) {
  if (!profile) {
    return (
      <header className="flex shrink-0 items-center justify-between gap-4 py-5">
        <div className="flex items-center gap-2.5">
          <SparkMark className="h-[17px] w-[17px] text-accent" />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            SparkGap
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">
          A little gap
        </span>
      </header>
    );
  }

  const role = profile.role.trim();
  const initial = firstName(profile.name).slice(0, 1).toUpperCase();

  return (
    <header className="flex shrink-0 items-center justify-between gap-2.5 py-5">
      <button
        type="button"
        onClick={onOpenSettings}
        title="Profile and settings"
        aria-label={`Open profile and settings for ${profile.name}${
          role ? `, ${role}` : ''
        }`}
        className={cn(
          'group flex min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-full border border-line bg-panel/70 py-1.5 pl-1.5 pr-2.5',
          'text-left transition-colors duration-200 hover:border-muted/40 hover:bg-panel',
        )}
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent/10 font-mono text-[10px] text-accent"
        >
          {initial || '·'}
        </span>
        <span className="min-w-0 truncate text-[11.5px] leading-5 text-ink">
          {profile.name}
          {role ? <span className="text-muted"> · {role}</span> : null}
        </span>
        <Settings2
          size={12}
          strokeWidth={1.8}
          aria-hidden="true"
          className="ml-0.5 shrink-0 text-muted/50 transition-colors group-hover:text-muted"
        />
      </button>

      <div
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-panel/70 px-2.5 py-1.5 font-mono text-[10px] leading-4 sm:gap-2 sm:px-3 sm:text-[10.5px]"
        aria-label={`${stats.streak} day streak. ${stats.todayMinutes} minutes today.`}
        title={`${stats.streak} day streak · ${stats.todayMinutes} minutes today`}
      >
        <span className="tabular text-accent">{stats.streak}d streak</span>
        <span className="h-1 w-1 rounded-full bg-muted/30" aria-hidden="true" />
        <span className="tabular text-muted">{stats.todayMinutes}m today</span>
      </div>
    </header>
  );
}
