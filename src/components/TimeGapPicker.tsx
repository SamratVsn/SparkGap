import { Loader2, Sparkles } from 'lucide-react';
import type { GapMinutes } from '../types';
import { GAP_OPTIONS } from '../types';
import { cn } from '../lib/utils';
import { PRIMARY_BUTTON } from '../lib/styles';

const GAP_CAPTIONS: Record<GapMinutes, string> = {
  5: 'A coffee-break gap. Enough for one sharp observation.',
  15: 'A small gap. Enough for a scene, a page, or a first draft.',
  30: 'Half an hour. Enough to go one layer deeper.',
  60: 'A full hour. Enough to feel the shape of something new.',
};

interface TimeGapPickerProps {
  minutes: GapMinutes;
  loading: boolean;
  hasSuggestions: boolean;
  onChange: (minutes: GapMinutes) => void;
  onSuggest: () => void;
}

export function TimeGapPicker({
  minutes,
  loading,
  hasSuggestions,
  onChange,
  onSuggest,
}: TimeGapPickerProps) {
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

      <div className="mt-6 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onSuggest}
          disabled={loading}
          className={cn(PRIMARY_BUTTON, 'min-w-[190px]')}
        >
          {loading ? (
            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
          )}
          {loading
            ? 'Finding ideas'
            : hasSuggestions
              ? 'Suggest a new set'
              : 'Suggest something'}
        </button>
        <p className="text-[11px] leading-5 text-muted/65">
          {hasSuggestions
            ? 'Want a different angle? Ask again.'
            : 'Nine ideas across Watch, Read, and Build.'}
        </p>
      </div>
    </section>
  );
}
