import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GapMinutes, Spark, SparkSource, ToastMessage, UserProfile, UserStats } from './types';
import { curatedSparks } from './data/curatedSparks';
import { firstName, greetingFor, localDateKey, longDateLabel } from './lib/date';
import { recordCompletion } from './lib/stats';
import {
  clearSparkGapData,
  loadProfile,
  loadStats,
  saveProfile,
  saveStats,
} from './lib/storage';
import { generateSparks, GeminiError } from './services/gemini';
import { useNow } from './hooks/useNow';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Onboarding } from './components/Onboarding';
import { TimeGapPicker } from './components/TimeGapPicker';
import { SparkList } from './components/SparkList';
import { FocusSession } from './components/FocusSession';
import { StatsBar } from './components/StatsBar';
import { TakeawayLog } from './components/TakeawayLog';
import { StreakMeter } from './components/StreakMeter';
import { SettingsDialog } from './components/SettingsDialog';
import { Toast } from './components/Toast';

const DEFAULT_GAP: GapMinutes = 15;

function scrollToTop(): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

export default function App() {
  const now = useNow();

  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [stats, setStats] = useState<UserStats>(() => loadStats());
  const statsRef = useRef(stats);

  const [minutes, setMinutes] = useState<GapMinutes>(DEFAULT_GAP);
  const [sparks, setSparks] = useState<Spark[]>(() => curatedSparks(DEFAULT_GAP));
  const [source, setSource] = useState<SparkSource>('curated');
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeSpark, setActiveSpark] = useState<Spark | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const requestRef = useRef(0);
  const toastIdRef = useRef(0);

  const onboarded = profile.name.trim().length > 0;

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  // Keep an open tab honest when the local calendar day rolls over.
  useEffect(() => {
    const today = localDateKey(now);
    if (statsRef.current.todayDate === today) return;

    const reset: UserStats = {
      ...statsRef.current,
      todayDate: today,
      todayMinutes: 0,
    };
    statsRef.current = reset;
    setStats(reset);
    saveStats(reset);
  }, [now]);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    [],
  );

  const pushToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    toastIdRef.current += 1;
    setToast({ ...next, id: toastIdRef.current });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const findSparks = useCallback(
    async (targetProfile: UserProfile, gap: GapMinutes) => {
      requestRef.current += 1;
      const request = requestRef.current;
      setLoading(true);
      setNotice(null);

      try {
        const result = await generateSparks({
          profile: targetProfile,
          minutes: gap,
          recentTitles: statsRef.current.takeaways.slice(0, 6).map((item) => item.title),
          now: new Date(),
        });

        if (requestRef.current !== request) return;
        setSparks(result);
        setSource('gemini');
      } catch (error) {
        if (requestRef.current !== request) return;

        setSparks(curatedSparks(gap));
        setSource('curated');

        if (error instanceof GeminiError && error.code === 'missing-key') {
          setNotice(
            import.meta.env.DEV
              ? 'Gemini is not connected. Add VITE_GEMINI_API_KEY to .env to personalise sparks, or keep using these handpicked starters.'
              : 'Gemini is not connected right now, so these are handpicked starters.',
          );
        } else if (error instanceof GeminiError && error.code === 'invalid-response') {
          setNotice(
            'The spark generator returned something odd, so these are handpicked starters. Try again in a moment.',
          );
        } else {
          setNotice(
            'Gemini is quiet right now, so these are handpicked starters. Try again in a moment.',
          );
        }
      } finally {
        if (requestRef.current === request) setLoading(false);
      }
    },
    [],
  );

  function handleGapChange(gap: GapMinutes): void {
    if (gap === minutes) return;
    requestRef.current += 1;
    setLoading(false);
    setMinutes(gap);
    setSparks(curatedSparks(gap));
    setSource('curated');
    setNotice(null);
  }

  function handleGenerate(): void {
    void findSparks(profile, minutes);
  }

  function handleOnboardingComplete(next: UserProfile): void {
    const saved = saveProfile(next);
    setProfile(saved);
    setMinutes(DEFAULT_GAP);
    setSparks(curatedSparks(DEFAULT_GAP));
    setSource('curated');
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    void findSparks(saved, DEFAULT_GAP);
  }

  function handleSettingsSave(next: UserProfile): void {
    const saved = saveProfile(next);
    setProfile(saved);
    setSettingsOpen(false);
    pushToast({ tone: 'success', title: 'Profile saved.' });
    if (!activeSpark) void findSparks(saved, minutes);
  }

  function handleReset(): void {
    clearSparkGapData();
    window.location.reload();
  }

  function handleTakeSpark(spark: Spark): void {
    setActiveSpark(spark);
    setSettingsOpen(false);
    scrollToTop();
  }

  function handleSaveTakeaway(loggedMinutes: number, note: string): void {
    if (!activeSpark) return;

    const result = recordCompletion(
      statsRef.current,
      {
        id: activeSpark.id,
        category: activeSpark.category,
        title: activeSpark.title,
        minutes: loggedMinutes,
        note,
      },
      new Date(),
    );

    if (result.duplicate) {
      setActiveSpark(null);
      pushToast({
        tone: 'error',
        title: 'Already saved.',
        description: 'That spark is already in your takeaway log.',
      });
      return;
    }

    statsRef.current = result.stats;
    setStats(result.stats);
    saveStats(result.stats);
    setActiveSpark(null);
    scrollToTop();

    const savedMinutes = result.stats.takeaways[0]?.minutes ?? loggedMinutes;
    const streakCopy = result.streakIncreased
      ? result.stats.streak === 1
        ? 'Your streak starts today.'
        : `Streak extended to ${result.stats.streak} days.`
      : 'Today is already counted.';

    pushToast({
      tone: 'success',
      title: 'Takeaway saved.',
      description: `${savedMinutes} min reclaimed. ${streakCopy}`,
    });
  }

  const completedIds = useMemo(
    () => new Set(stats.takeaways.map((item) => item.id)),
    [stats.takeaways],
  );

  const contextLine = [
    profile.role,
    profile.interests.slice(0, 3).join(', ') +
      (profile.interests.length > 3 ? ` +${profile.interests.length - 3}` : ''),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col px-5 sm:px-8">
      <Header now={now} onOpenSettings={onboarded ? () => setSettingsOpen(true) : undefined} />

      {!onboarded ? (
        <main className="flex flex-1 items-center">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
      ) : (
        <main className="flex-1">
          {activeSpark ? (
            <FocusSession
              spark={activeSpark}
              onSave={handleSaveTakeaway}
              onDiscard={() => setActiveSpark(null)}
            />
          ) : (
            <>
              <section className="reveal pt-10 sm:pt-14">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {longDateLabel(now)}
                    </p>
                    <h1 className="mt-3 text-[clamp(2rem,5.2vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.04em] text-ink">
                      {greetingFor(now)}, {firstName(profile.name)}.
                    </h1>
                    {contextLine ? (
                      <p className="mt-3 max-w-[54ch] text-[11.5px] leading-5 text-muted/80">
                        {contextLine}
                      </p>
                    ) : null}
                  </div>

                  <div className="shrink-0 sm:pb-1">
                    <StreakMeter stats={stats} now={now} />
                  </div>
                </div>

                <p className="mt-5 max-w-[50ch] text-[14.5px] leading-7 text-muted">
                  A little gap is enough. Pick how much time you have and find something
                  worth doing with it.
                </p>

                <TimeGapPicker
                  minutes={minutes}
                  loading={loading}
                  onChange={handleGapChange}
                  onGenerate={handleGenerate}
                />
              </section>

              <SparkList
                sparks={sparks}
                loading={loading}
                source={source}
                notice={notice}
                minutes={minutes}
                completedIds={completedIds}
                onTake={handleTakeSpark}
                onRefresh={handleGenerate}
              />
            </>
          )}

          <StatsBar stats={stats} />
          <TakeawayLog takeaways={stats.takeaways} now={now} />
        </main>
      )}

      <Footer />

      {onboarded ? (
        <SettingsDialog
          open={settingsOpen}
          profile={profile}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSettingsSave}
          onReset={handleReset}
        />
      ) : null}

      {toast ? (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ) : null}
    </div>
  );
}
