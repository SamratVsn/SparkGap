import { Check, CircleAlert, CornerDownRight, RefreshCw } from 'lucide-react';
import type { Spark, SparkSource } from '../types';
import { SPARK_CATEGORIES } from '../types';
import { CATEGORY_META } from '../lib/categoryMeta';
import { ICON_BUTTON } from '../lib/styles';
import { cn, sparkKey } from '../lib/utils';

interface SparkListProps {
  sparks: Spark[];
  loading: boolean;
  source: SparkSource;
  notice: string | null;
  minutes: number;
  completedAtByKey: Map<string, string>;
  onCheck: (spark: Spark) => void;
  onRefresh: () => void;
}

function SparkSkeleton() {
  return (
    <div className="flex gap-4 border-b border-line py-5">
      <div className="mt-0.5 h-[22px] w-[22px] shrink-0 animate-pulse rounded-full bg-line/60" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="h-2 w-20 animate-pulse rounded bg-line/60" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-line/70" />
        <div className="h-2.5 w-full animate-pulse rounded bg-line/40" />
        <div className="h-2.5 w-4/5 animate-pulse rounded bg-line/30" />
      </div>
    </div>
  );
}

const GROUP_HINT = {
  Watch: 'something to watch',
  Read: 'something to read',
  Build: 'something to make',
} as const;

export function SparkList({
  sparks,
  loading,
  source,
  notice,
  minutes,
  completedAtByKey,
  onCheck,
  onRefresh,
}: SparkListProps) {
  const checkedCount = sparks.filter((spark) =>
    completedAtByKey.has(sparkKey(spark)),
  ).length;

  const sourceLabel = loading
    ? 'Finding a wider set of ideas…'
    : source === 'gemini'
      ? 'Personalised by Gemini'
      : 'Handpicked starters';

  return (
    <section aria-labelledby="sparks-heading" className="mt-14">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            id="sparks-heading"
            className="text-[19px] font-medium tracking-[-0.025em] text-ink"
          >
            What you can do in {minutes} minutes
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] leading-5 text-muted"
          >
            <span
              className={cn(
                'h-1 w-1 rounded-full',
                source === 'gemini' && !loading ? 'bg-accent' : 'bg-muted/50',
                loading && 'soft-pulse bg-accent',
              )}
              aria-hidden="true"
            />
            <span>{sourceLabel}</span>
            {!loading && sparks.length > 0 ? (
              <>
                <span className="text-muted/30" aria-hidden="true">
                  ·
                </span>
                <span className="tabular">
                  {checkedCount} of {sparks.length} checked
                </span>
              </>
            ) : null}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className={ICON_BUTTON}
          aria-label="Find a new set of ideas"
          title="Find a new set of ideas"
        >
          <RefreshCw
            size={14}
            strokeWidth={1.8}
            className={loading ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
        </button>
      </div>

      <p className="mt-4 max-w-[54ch] text-[12.5px] leading-6 text-muted/85">
        Tick the ones you actually do. Each check is saved to your history and counts
        toward today&apos;s minutes.
      </p>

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

      <div className="mt-7" aria-busy={loading}>
        {loading ? (
          <>
            <span className="sr-only">Finding ideas for {minutes} minutes.</span>
            <SparkSkeleton />
            <SparkSkeleton />
            <SparkSkeleton />
            <SparkSkeleton />
          </>
        ) : (
          SPARK_CATEGORIES.map((category) => {
            const items = sparks.filter((spark) => spark.category === category);
            if (items.length === 0) return null;

            const meta = CATEGORY_META[category];
            const Icon = meta.icon;

            return (
              <section key={category} aria-labelledby={`group-${category}`} className="mt-8 first:mt-0">
                <div className="flex items-center gap-2 border-b border-line pb-2">
                  <Icon
                    size={13}
                    strokeWidth={1.8}
                    className={meta.text}
                    aria-hidden="true"
                  />
                  <h3
                    id={`group-${category}`}
                    className={cn(
                      'font-mono text-[10px] uppercase tracking-[0.16em]',
                      meta.text,
                    )}
                  >
                    {category}
                  </h3>
                  <span className="font-mono text-[9px] tabular text-muted/50">
                    {items.length}
                  </span>
                  <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-muted/35">
                    {GROUP_HINT[category]}
                  </span>
                </div>

                {items.map((spark) => {
                  const key = sparkKey(spark);
                  const completedAt = completedAtByKey.get(key);
                  const checked = Boolean(completedAt);

                  return (
                    <label
                      key={spark.id}
                      className={cn(
                        'group flex items-start gap-4 border-b border-line py-5 transition-colors duration-200',
                        checked
                          ? 'cursor-default'
                          : 'cursor-pointer hover:bg-white/[0.012]',
                      )}
                    >
                      <span
                        className={cn(
                          'relative mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-colors duration-200',
                          'focus-within:ring-2 focus-within:ring-accent/60 focus-within:ring-offset-2 focus-within:ring-offset-canvas',
                          checked
                            ? 'border-accent bg-accent text-[#04120c]'
                            : 'border-line text-transparent group-hover:border-accent/50 group-hover:text-accent/40',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          aria-disabled={checked || undefined}
                          onChange={() => {
                            if (!checked) onCheck(spark);
                          }}
                          aria-label={
                            checked
                              ? `${spark.title}, checked`
                              : `Check off ${spark.title}`
                          }
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 aria-disabled:cursor-default"
                        />
                        <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.13em]">
                          <span className="tabular text-muted">{spark.minutes} min</span>
                          {checked ? (
                            <span className="ml-auto inline-flex items-center gap-1 normal-case tracking-normal text-accent">
                              <Check size={10} strokeWidth={2.4} aria-hidden="true" />
                              Checked today
                            </span>
                          ) : null}
                        </span>

                        <span
                          className={cn(
                            'mt-1.5 block text-[15.5px] font-medium leading-snug tracking-[-0.015em]',
                            checked ? 'text-muted' : 'text-ink',
                          )}
                        >
                          {spark.title}
                        </span>

                        <span className="mt-1 block text-[12.5px] leading-6 text-muted">
                          {spark.summary}
                        </span>

                        {!checked ? (
                          <span className="mt-2.5 flex items-start gap-2 border-l border-line pl-2.5 text-[11.5px] leading-5 text-ink/60">
                            <CornerDownRight
                              size={11}
                              className="mt-[4px] shrink-0 text-muted/50"
                              aria-hidden="true"
                            />
                            <span>{spark.action}</span>
                          </span>
                        ) : null}
                      </span>
                    </label>
                  );
                })}
              </section>
            );
          })
        )}
      </div>
    </section>
  );
}
