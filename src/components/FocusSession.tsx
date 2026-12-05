import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Pause, Play, X } from 'lucide-react';
import type { Spark } from '../types';
import { formatClock } from '../lib/date';
import { CATEGORY_META } from '../lib/categoryMeta';
import { PRIMARY_BUTTON, QUIET_BUTTON } from '../lib/styles';
import { cn } from '../lib/utils';

interface FocusSessionProps {
  spark: Spark;
  onSave: (minutes: number, note: string) => void;
  onDiscard: () => void;
}

type Phase = 'focus' | 'reflect';

export function FocusSession({ spark, onSave, onDiscard }: FocusSessionProps) {
  const meta = CATEGORY_META[spark.category];
  const Icon = meta.icon;

  const [phase, setPhase] = useState<Phase>('focus');
  const [paused, setPaused] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [frozenSeconds, setFrozenSeconds] = useState(0);
  const [note, setNote] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);

  const baseMsRef = useRef(0);
  const startedAtRef = useRef(Date.now());
  const submittingRef = useRef(false);

  useEffect(() => {
    if (paused || phase !== 'focus') return;

    startedAtRef.current = Date.now();
    const tick = () => {
      setElapsedMs(baseMsRef.current + (Date.now() - startedAtRef.current));
    };

    tick();
    const interval = window.setInterval(tick, 500);

    return () => {
      window.clearInterval(interval);
      baseMsRef.current += Date.now() - startedAtRef.current;
    };
  }, [paused, phase]);

  const plannedSeconds = spark.minutes * 60;
  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const remainingSeconds = plannedSeconds - elapsedSeconds;
  const overtime = remainingSeconds < 0;
  const progress = Math.min(1, elapsedSeconds / plannedSeconds);
  const displaySeconds = Math.abs(remainingSeconds);
  const loggedMinutes = Math.max(1, Math.ceil(frozenSeconds / 60));

  function finishSession(): void {
    const totalMs = paused
      ? baseMsRef.current
      : baseMsRef.current + (Date.now() - startedAtRef.current);
    const seconds = Math.max(0, Math.floor(totalMs / 1000));
    setElapsedMs(totalMs);
    setFrozenSeconds(seconds);
    setPaused(true);
    setPhase('reflect');
  }

  function togglePause(): void {
    if (!paused) {
      setElapsedMs(baseMsRef.current + (Date.now() - startedAtRef.current));
    }
    setPaused((current) => !current);
  }

  function handleSave(): void {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSaving(true);
    onSave(loggedMinutes, note.trim());
  }

  return (
    <section
      aria-labelledby="session-title"
      className="reveal mt-8 overflow-hidden rounded-xl border border-line bg-panel/60 shadow-[0_24px_80px_-48px_rgba(0,0,0,0.95)] sm:mt-10"
    >
      <div className={cn('h-px w-full opacity-50', meta.dot)} aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <Icon size={13} strokeWidth={1.8} className={meta.text} aria-hidden="true" />
          <span className={meta.text}>{spark.category}</span>
          <span className="text-muted/30">/</span>
          <span className="tabular text-muted">{spark.minutes} min</span>
        </div>

        {confirmDiscard ? (
          <div className="flex items-center gap-2 text-[10.5px]">
            <span className="text-muted">Discard session?</span>
            <button
              type="button"
              onClick={() => setConfirmDiscard(false)}
              className="rounded px-1 py-0.5 text-muted transition-colors hover:text-ink"
            >
              Keep going
            </button>
            <button
              type="button"
              onClick={onDiscard}
              className="rounded px-1 py-0.5 font-medium text-watch transition-colors hover:text-[#fda4af]"
            >
              Discard
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            aria-label="Discard this session"
            className="rounded p-1 text-muted/70 transition-colors hover:text-ink"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="px-5 pb-8 pt-7 sm:px-8 sm:pb-9 sm:pt-8">
        <h2
          id="session-title"
          className="max-w-[24ch] text-[clamp(1.5rem,4vw,2rem)] font-medium leading-[1.12] tracking-[-0.035em] text-ink"
        >
          {spark.title}
        </h2>

        <p className="mt-2.5 max-w-[56ch] text-[13px] leading-6 text-muted">{spark.summary}</p>

        <div className="mt-5 border-l border-line pl-3">
          <p className="text-[12.5px] leading-6 text-ink/70">{spark.action}</p>
        </div>

        {phase === 'focus' ? (
          <>
            <div className="mt-9 border-t border-line pt-7">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {paused ? 'Paused' : overtime ? 'Overtime' : 'Time remaining'}
                  </p>
                  <div
                    className={cn(
                      'mt-2 font-mono text-[clamp(2.6rem,10vw,3.8rem)] leading-none tabular tracking-[-0.05em]',
                      overtime ? 'text-watch' : 'text-ink',
                    )}
                    aria-label={`${Math.max(0, Math.ceil(remainingSeconds / 60))} minutes remaining`}
                  >
                    {overtime ? '+' : ''}
                    {formatClock(displaySeconds)}
                  </div>
                </div>

                <div className="pb-1 text-right">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted/70">
                    {spark.minutes} min planned
                  </p>
                  <p className="mt-1 font-mono text-[10px] tabular text-muted/45">
                    {paused ? 'timer on hold' : 'timer running'}
                  </p>
                </div>
              </div>

              <div className="relative mt-5 h-[2px] w-full overflow-hidden bg-line">
                <div
                  className={cn(
                    'h-full transition-[width] duration-500 ease-linear',
                    overtime ? 'bg-watch' : 'bg-accent',
                  )}
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-muted/45">
                <span>Start</span>
                <span>{Math.round(progress * 100)}%</span>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <button type="button" onClick={finishSession} className={PRIMARY_BUTTON}>
                <Check size={15} strokeWidth={2} aria-hidden="true" />
                Finish &amp; save
              </button>
              <button
                type="button"
                onClick={togglePause}
                className={QUIET_BUTTON}
              >
                {paused ? (
                  <>
                    <Play size={14} strokeWidth={1.8} aria-hidden="true" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause size={14} strokeWidth={1.8} aria-hidden="true" />
                    Pause
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="mt-9 border-t border-line pt-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              Session complete
            </p>
            <h3 className="mt-2 text-[19px] font-medium tracking-[-0.02em] text-ink">
              What stayed with you?
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
              One line is enough. It goes straight into your takeaway log.
            </p>

            <label htmlFor="takeaway-note" className="sr-only">
              Your takeaway
            </label>
            <textarea
              id="takeaway-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              maxLength={280}
              autoFocus
              placeholder="A sentence, a question, something to try next."
              className="mt-4 w-full resize-none rounded-md border border-line bg-canvas/50 px-3.5 py-3 text-[13.5px] leading-6 text-ink placeholder:text-muted/40 focus:border-accent focus-visible:outline-none"
            />

            <div className="mt-2 flex justify-between font-mono text-[10px] tabular text-muted/60">
              <span>{loggedMinutes} min logged</span>
              <span>{note.length}/280</span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className={PRIMARY_BUTTON}
              >
                {saving ? (
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Check size={15} strokeWidth={2} aria-hidden="true" />
                )}
                Save takeaway
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase('focus');
                  setPaused(true);
                }}
                className={QUIET_BUTTON}
              >
                Back to timer
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
