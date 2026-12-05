import { Loader2, Sparkles } from 'lucide-react';
import type { GapMinutes } from '../types';
import { GAP_OPTIONS } from '../types';
import { cn } from '../lib/utils';
import { PRIMARY_BUTTON } from '../lib/styles';

const GAP_CAPTIONS: Record<GapMinutes, string> = {
  5: 'A coffee-break gap. Enough for one sharp observation.',
  15: 'A small gap. Enough for a chapter, a scene, or a first draft.',
  30: 'Half an hour. Enough to go one layer deeper.',
  60: 'A full hour. Enough to feel the shape of something new.',
};

interface TimeGapPickerProps {
  minutes: GapMinutes;
  loading: boolean;
  onChange: (minutes: GapMinutes) => void;
  onGenerate: () => void;
}

export function TimeGapPicker({
  minutes,
  loading,
  onChange,
  onGenerate,
}: TimeGapPickerProps) {
  return (
    <section aria-labelledby="gap-heading" className="mt-10">
      <h2
        id="gap-heading"
        className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
      >
        How much time do you have?
      </h2>

      <div
        role="radiogroup"
        aria-label="Available free time"
        className="mt-3 grid grid-cols-4 divide-x divide-line overflow-hidden rounded-md border border-line bg-panel/40"
      >
        {GAP_OPTIONS.map((option) => {
          const selected = option === minutes;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 py-3.5 transition-colors duration-200 sm:py-4',
                selected
                  ? 'bg-accent/[0.07] text-accent'
                  : 'text-muted hover:bg-white/[0.02] hover:text-ink',
              )}
            >
              {selected ? (
                <span className="absolute inset-x-0 top-0 h-px bg-accent" aria-hidden="true" />
              ) : null}
              <span className="font-mono text-[20px] leading-none tabular tracking-[-0.02em]">
                {option < 10 ? `0${option}` : option}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] opacity-65">
                min
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[42ch] text-[13px] leading-6 text-muted">
          {GAP_CAPTIONS[minutes]}
        </p>

        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className={cn(PRIMARY_BUTTON, 'w-full shrink-0 sm:w-auto')}
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              Finding sparks
            </>
          ) : (
            <>
              <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
              Find my spark
            </>
          )}
        </button>
      </div>
    </section>
  );
}
