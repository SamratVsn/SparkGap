import type { GapMinutes } from '../types';
import { GAP_OPTIONS } from '../types';
import { cn } from '../lib/utils';

const GAP_CAPTIONS: Record<GapMinutes, string> = {
  5: 'A coffee-break gap. Enough for one sharp observation.',
  15: 'A small gap. Enough for a scene, a page, or a first draft.',
  30: 'Half an hour. Enough to go one layer deeper.',
  60: 'A full hour. Enough to feel the shape of something new.',
};

interface TimeGapPickerProps {
  minutes: GapMinutes;
  onChange: (minutes: GapMinutes) => void;
}

export function TimeGapPicker({ minutes, onChange }: TimeGapPickerProps) {
  return (
    <section aria-labelledby="gap-heading" className="mt-8">
      <h2 id="gap-heading" className="sr-only">
        How much time do you have?
      </h2>

      <div
        role="group"
        aria-label="Available free time"
        className="inline-flex items-center gap-1 rounded-full border border-line bg-panel/60 p-1"
      >
        {GAP_OPTIONS.map((option) => {
          const selected = option === minutes;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className={cn(
                'min-w-[54px] rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors duration-200',
                selected
                  ? 'bg-accent/[0.12] text-accent ring-1 ring-inset ring-accent/40'
                  : 'text-muted hover:bg-white/[0.03] hover:text-ink',
              )}
            >
              {option}m
            </button>
          );
        })}
      </div>

      <p className="mx-auto mt-4 max-w-[44ch] text-[12.5px] leading-6 text-muted/90">
        {GAP_CAPTIONS[minutes]}
      </p>
    </section>
  );
}
