import type { UserProfile } from '../types';
import { ProfileForm } from './ProfileForm';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  return (
    <section className="reveal w-full py-12 sm:py-20">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent/90">
        A little gap is enough
      </p>

      <h1 className="mt-5 max-w-[14ch] text-[clamp(2.35rem,7vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em] text-ink">
        A little context before the first spark.
      </h1>

      <p className="mt-6 max-w-[52ch] text-[14.5px] leading-7 text-muted">
        SparkGap turns spare minutes into small things worth watching, reading, or building.
        Tell it what you are curious about. Your profile and check history stay in this browser;
        sparks are generated with Gemini.
      </p>

      <div className="mt-10 border-t border-line pt-8">
        <ProfileForm
          submitLabel="Start with a spark"
          onSubmit={onComplete}
          autoFocus
        />
      </div>
    </section>
  );
}
