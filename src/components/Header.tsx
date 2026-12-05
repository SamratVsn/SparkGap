import { Settings2 } from 'lucide-react';
import { shortDateLabel, timeLabel } from '../lib/date';
import { ICON_BUTTON } from '../lib/styles';
import { SparkMark } from './SparkMark';

interface HeaderProps {
  now: Date;
  onOpenSettings?: () => void;
}

export function Header({ now, onOpenSettings }: HeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line/80 py-5">
      <div className="flex items-center gap-2.5">
        <SparkMark className="h-[17px] w-[17px] text-accent" />
        <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">SparkGap</span>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <span className="font-mono text-[10.5px] tracking-[0.08em] text-muted">
          <span className="hidden uppercase sm:inline">{shortDateLabel(now)} / </span>
          <span className="tabular">{timeLabel(now)}</span>
        </span>

        {onOpenSettings ? (
          <button
            type="button"
            onClick={onOpenSettings}
            className={ICON_BUTTON}
            aria-label="Profile and settings"
          >
            <Settings2 size={15} strokeWidth={1.7} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </header>
  );
}
