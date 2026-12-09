import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GapMinutes, Spark, SparkSource, ToastMessage, UserProfile, UserStats } from './types';
import { curatedSparks } from './data/curatedSparks';
import { localDateKey } from './lib/date';
import { recordCompletion } from './lib/stats';
import {
  clearSparkGapData,
  loadProfile,
  loadStats,
  saveProfile,
  saveStats,
} from './lib/storage';
import { generateSparks, GeminiError } from './services/gemini';
import { createId, sparkKey } from './lib/utils';
import { useNow } from './hooks/useNow';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Onboarding } from './components/Onboarding';
import { TimeGapPicker } from './components/TimeGapPicker';
import { SparkList } from './components/SparkList';
import { StatsBar } from './components/StatsBar';
import { CheckHistory } from './components/CheckHistory';
import { SparkMark } from './components/SparkMark';
import { SettingsDialog } from './components/SettingsDialog';
import { Toast } from './components/Toast';

const DEFAULT_GAP: GapMinutes = 15;

export default function App() {
  const now = useNow();

  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [stats, setStats] = useState<UserStats>(() => loadStats());
  const statsRef = useRef(stats);

  const [minutes, setMinutes] = useState<GapMinutes>(DEFAULT_GAP);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [source, setSource] = useState<SparkSource>('curated');
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const requestRef = useRef(0);
  const toastIdRef = useRef(0);
  const suggestedTitlesRef = useRef<string[]>([]);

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

      const seenTitles = [
        ...statsRef.current.takeaways.slice(0, 10).map((item) => item.title),
        ...suggestedTitlesRef.current,
      ];

      try {
        const result = await generateSparks({
          profile: targetProfile,
          minutes: gap,
          recentTitles: seenTitles,
          now: new Date(),
        });

        if (requestRef.current !== request) return;
        suggestedTitlesRef.current = [
          ...result.map((spark) => spark.title),
          ...suggestedTitlesRef.current,
        ].slice(0, 24);
        setSparks(result);
        setSource('gemini');
      } catch (error) {
        if (requestRef.current !== request) return;

        const fallback = curatedSparks(gap, { excludeTitles: seenTitles });
        suggestedTitlesRef.current = [
          ...fallback.map((spark) => spark.title),
          ...suggestedTitlesRef.current,
        ].slice(0, 24);
        setSparks(fallback);
        setSource('curated');

        if (error instanceof GeminiError && error.code === 'missing-key') {
          setNotice(
            import.meta.env.DEV
              ? 'Gemini is not connected. Add VITE_GEMINI_API_KEY to .env to personalise these ideas, or keep using the handpicked set.'
              : 'Gemini is not connected right now, so these are handpicked ideas.',
          );
        } else if (error instanceof GeminiError && error.code === 'invalid-response') {
          setNotice(
            'The idea generator returned something odd, so these are handpicked. Try again in a moment.',
          );
        } else {
          setNotice(
            'Gemini is quiet right now, so these are handpicked ideas. Try again in a moment.',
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
    setSparks([]);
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
    setSparks([]);
    setSource('curated');
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleSettingsSave(next: UserProfile): void {
    const saved = saveProfile(next);
    setProfile(saved);
    setSettingsOpen(false);
    setSparks([]);
    setSource('curated');
    setNotice(null);
    pushToast({
      tone: 'success',
      title: 'Profile saved.',
      description: 'Ask for a new set of ideas whenever you are ready.',
    });
  }

  function handleReset(): void {
    clearSparkGapData();
    window.location.reload();
  }

  function handleCheck(spark: Spark): void {
    const key = sparkKey(spark);
    const previousStats = statsRef.current;
    const todayKey = localDateKey(new Date());
    const alreadyChecked = previousStats.takeaways.some(
      (takeaway) =>
        sparkKey(takeaway) === key &&
        localDateKey(new Date(takeaway.completedAt)) === todayKey,
    );

    if (alreadyChecked) {
      pushToast({
        tone: 'error',
        title: 'Already checked.',
        description: 'That one is already checked today.',
      });
      return;
    }

    const result = recordCompletion(
      statsRef.current,
      {
        id: createId(),
        category: spark.category,
        title: spark.title,
        minutes: spark.minutes,
        note: '',
      },
      new Date(),
    );

    if (result.duplicate) {
      pushToast({
        tone: 'error',
        title: 'Already checked.',
        description: 'That one is already checked today.',
      });
      return;
    }

    statsRef.current = result.stats;
    setStats(result.stats);
    saveStats(result.stats);

    const streakCopy = result.streakIncreased
      ? result.stats.streak === 1
        ? 'Your streak starts today.'
        : `Streak extended to ${result.stats.streak} days.`
      : 'Today is already counted.';

    pushToast({
      tone: 'success',
      title: 'Checked off.',
      description: `${spark.minutes} min reclaimed. ${streakCopy}`,
      action: {
        label: 'Undo',
        onClick: () => {
          statsRef.current = previousStats;
          setStats(previousStats);
          saveStats(previousStats);
        },
      },
    });
  }

  const completedAtByKey = useMemo(() => {
    const map = new Map<string, string>();
    const todayKey = localDateKey(now);
    for (const takeaway of stats.takeaways) {
      if (localDateKey(new Date(takeaway.completedAt)) !== todayKey) continue;
      const key = sparkKey(takeaway);
      if (!map.has(key)) map.set(key, takeaway.completedAt);
    }
    return map;
  }, [stats.takeaways, now]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col px-5 sm:px-8">
      <Header
        profile={onboarded ? profile : null}
        stats={stats}
        onOpenSettings={onboarded ? () => setSettingsOpen(true) : undefined}
      />

      {!onboarded ? (
        <main className="flex flex-1 items-center">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
      ) : (
        <main className="flex-1">
          <section className="reveal pt-12 text-center sm:pt-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.07] px-3 py-1.5">
              <SparkMark className="h-3 w-3 text-accent" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-accent">
                Free time
              </span>
            </span>

            <h1 className="mx-auto mt-6 max-w-[20ch] text-[clamp(2.4rem,7vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.05em] text-ink">
              Got a spare moment?
            </h1>

            <p className="mx-auto mt-4 max-w-[48ch] text-[14px] leading-7 text-muted">
              Pick a gap, ask for a set of ideas when you want them, then tick off what you
              actually do. Nothing is generated until you ask.
            </p>

            <TimeGapPicker
              minutes={minutes}
              loading={loading}
              hasSuggestions={sparks.length > 0}
              onChange={handleGapChange}
              onSuggest={handleGenerate}
            />
          </section>

          <SparkList
            sparks={sparks}
            loading={loading}
            source={source}
            notice={notice}
            minutes={minutes}
            profile={profile}
            completedAtByKey={completedAtByKey}
            onCheck={handleCheck}
            onRefresh={handleGenerate}
          />

          <StatsBar stats={stats} />
          <CheckHistory takeaways={stats.takeaways} now={now} />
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
