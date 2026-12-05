import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Takeaway } from '../types';
import { CATEGORY_META } from '../lib/categoryMeta';
import { completedAtLabel } from '../lib/date';
import { TEXT_BUTTON } from '../lib/styles';
import { cn } from '../lib/utils';

interface CheckHistoryProps {
  takeaways: Takeaway[];
  now: Date;
}

const COLLAPSED_COUNT = 6;

export function CheckHistory({ takeaways, now }: CheckHistoryProps) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? takeaways : takeaways.slice(0, COLLAPSED_COUNT);
  const hiddenCount = Math.max(0, takeaways.length - COLLAPSED_COUNT);

  return (
    <section aria-labelledby="log-heading" className="mt-16">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="log-heading"
          className="text-[17px] font-medium tracking-[-0.02em] text-ink"
        >
          Checked off
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted/70">
          {takeaways.length} total
        </span>
      </div>

      {takeaways.length === 0 ? (
        <div className="mt-5 border-y border-line px-1 py-9">
          <p className="max-w-[46ch] text-[13px] leading-6 text-muted">
            Nothing checked yet. Tick anything above and it will show up here, so you
            can see what you have already watched, read, or made.
          </p>
        </div>
      ) : (
        <>
          <ol className="mt-5 border-t border-line">
            {visible.map((takeaway) => {
              const meta = CATEGORY_META[takeaway.category];
              return (
                <li key={takeaway.id} className="border-b border-line/80 py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em]">
                      <span
                        className={cn('h-1.5 w-1.5 rounded-full', meta.dot)}
                        aria-hidden="true"
                      />
                      <span className={meta.text}>{takeaway.category}</span>
                      <span className="text-muted/30" aria-hidden="true">
                        /
                      </span>
                      <time
                        dateTime={takeaway.completedAt}
                        className="normal-case tracking-normal text-muted"
                      >
                        {completedAtLabel(takeaway.completedAt, now)}
                      </time>
                    </div>
                    <span className="shrink-0 font-mono text-[10.5px] tabular text-muted">
                      {takeaway.minutes} min
                    </span>
                  </div>

                  <h3 className="mt-2 text-[14px] font-medium leading-snug tracking-[-0.01em] text-ink">
                    {takeaway.title}
                  </h3>

                  {takeaway.note ? (
                    <p className="mt-1.5 max-w-[64ch] text-[12.5px] leading-6 text-muted">
                      &ldquo;{takeaway.note}&rdquo;
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>

          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowAll((current) => !current)}
              className={cn(TEXT_BUTTON, 'mt-4')}
            >
              {showAll ? (
                <>
                  <ChevronUp size={14} aria-hidden="true" />
                  Show fewer
                </>
              ) : (
                <>
                  <ChevronDown size={14} aria-hidden="true" />
                  Show all {takeaways.length}
                </>
              )}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
