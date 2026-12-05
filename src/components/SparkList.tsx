import { Check, CircleAlert, CornerDownRight, RefreshCw } from 'lucide-react';
import type { Spark, SparkSource } from '../types';
import { CATEGORY_META } from '../lib/categoryMeta';
import { ICON_BUTTON, TEXT_BUTTON } from '../lib/styles';
import { cn } from '../lib/utils';

interface SparkListProps {
  sparks: Spark[];
  loading: boolean;
  source: SparkSource;
  notice: string | null;
  minutes: number;
  completedIds: Set<string>;
  onTake: (spark: Spark) => void;
  onRefresh: () => void;
}

function SparkSkeleton() {
  return (
    <div className="flex gap-4 border-b border-line py-6">
      <div className="mt-0.5 h-8 w-8 shrink-0 animate-pulse rounded-md bg-line/60" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="h-2 w-24 animate-pulse rounded bg-line/60" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-line/70" />
        <div className="h-2.5 w-full animate-pulse rounded bg-line/40" />
        <div className="h-2.5 w-5/6 animate-pulse rounded bg-line/40" />
        <div className="h-2.5 w-2/5 animate-pulse rounded bg-line/30" />
      </div>
    </div>
  );
}

export function SparkList({
  sparks,
  loading,
  source,
  notice,
  minutes,
  completedIds,
  onTake,
  onRefresh,
}: SparkListProps) {
  const sourceLabel = loading
    ? 'Asking Gemini for a few good ideas…'
    : source === 'gemini'
      ? 'Personalised by Gemini'
      : 'Handpicked starters';

  return (
    <section aria-labelledby="sparks-heading" className="mt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="sparks-heading"
            className="text-[17px] font-medium tracking-[-0.02em] text-ink"
          >
            Three ways to use {minutes} minutes
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-muted"
          >
            <span
              className={cn(
                'h-1 w-1 rounded-full',
                source === 'gemini' && !loading ? 'bg-accent' : 'bg-muted/50',
                loading && 'soft-pulse bg-accent',
              )}
              aria-hidden="true"
            />
            {sourceLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className={ICON_BUTTON}
          aria-label="Find new sparks"
          title="Find new sparks"
        >
          <RefreshCw
            size={14}
            strokeWidth={1.8}
            className={loading ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
        </button>
      </div>

      {notice ? (
        <div className="mt-4 flex items-start gap-2 border-l border-watch/40 pl-3">
          <CircleAlert
            size={13}
            className="mt-[3px] shrink-0 text-watch/80"
            aria-hidden="true"
          />
          <p className="text-[11.5px] leading-5 text-muted">{notice}</p>
        </div>
      ) : null}

      <div className="mt-6 border-t border-line" aria-busy={loading}>
        {loading ? (
          <>
            <span className="sr-only">Finding sparks for {minutes} minutes.</span>
            <SparkSkeleton />
            <SparkSkeleton />
            <SparkSkeleton />
          </>
        ) : (
          sparks.map((spark) => {
            const meta = CATEGORY_META[spark.category];
            const Icon = meta.icon;
            const completed = completedIds.has(spark.id);

            return (
              <article
                key={spark.id}
                className="group flex gap-4 border-b border-line py-6 transition-colors duration-200 hover:bg-white/[0.012]"
              >
                <div
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border',
                    meta.border,
                    meta.bg,
                    meta.text,
                  )}
                >
                  <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className={meta.text}>{spark.category}</span>
                    <span className="text-muted/30">/</span>
                    <span className="tabular text-muted">{spark.minutes} min</span>
                  </div>

                  <h3 className="mt-2 text-[16px] font-medium leading-snug tracking-[-0.015em] text-ink">
                    {spark.title}
                  </h3>

                  <p className="mt-1.5 text-[13px] leading-6 text-muted">{spark.summary}</p>

                  <div className="mt-3 flex items-start gap-2 border-l border-line py-0.5 pl-3">
                    <CornerDownRight
                      size={12}
                      className="mt-[5px] shrink-0 text-muted/60"
                      aria-hidden="true"
                    />
                    <p className="text-[12.5px] leading-6 text-ink/70">{spark.action}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTake(spark)}
                    disabled={completed}
                    className={cn(
                      TEXT_BUTTON,
                      'mt-4',
                      completed && 'text-muted hover:text-muted',
                    )}
                  >
                    {completed ? (
                      <>
                        <Check size={13} strokeWidth={2} aria-hidden="true" />
                        Saved to your log
                      </>
                    ) : (
                      <>Take this spark</>
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
