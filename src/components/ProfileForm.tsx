import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Plus, X } from 'lucide-react';
import type { UserProfile } from '../types';
import { PRIMARY_BUTTON } from '../lib/styles';
import { cn } from '../lib/utils';

const EMPTY_PROFILE: UserProfile = { name: '', role: '', interests: [] };
const MAX_INTERESTS = 12;

const SUGGESTED_INTERESTS = [
  'Design',
  'Typography',
  'Systems thinking',
  'Cities',
  'Climate',
  'Psychology',
  'Film',
  'Music',
  'Code',
  'Writing',
];

interface ProfileFormProps {
  initial?: UserProfile;
  submitLabel: string;
  onSubmit: (profile: UserProfile) => void;
  compact?: boolean;
  autoFocus?: boolean;
}

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
  compact = false,
  autoFocus = false,
}: ProfileFormProps) {
  const initialProfile = initial ?? EMPTY_PROFILE;
  const uid = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialProfile.name);
  const [role, setRole] = useState(initialProfile.role);
  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
  const [draft, setDraft] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [interestError, setInterestError] = useState<string | null>(null);

  useEffect(() => {
    setName(initialProfile.name);
    setRole(initialProfile.role);
    setInterests(initialProfile.interests);
  }, [initialProfile]);

  const suggestions = SUGGESTED_INTERESTS.filter(
    (suggestion) =>
      !interests.some((interest) => interest.toLowerCase() === suggestion.toLowerCase()),
  );

  function addInterest(rawValue: string): void {
    const value = rawValue.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!value) return;

    if (interests.length >= MAX_INTERESTS) {
      setInterestError('Twelve is plenty. Remove one to add another.');
      return;
    }

    if (interests.some((interest) => interest.toLowerCase() === value.toLowerCase())) {
      setDraft('');
      return;
    }

    setInterests((current) => [...current, value]);
    setDraft('');
    setInterestError(null);
  }

  function removeInterest(value: string): void {
    setInterests((current) => current.filter((interest) => interest !== value));
    setInterestError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError('Tell us what to call you.');
      nameRef.current?.focus();
      return;
    }

    onSubmit({
      name: trimmedName,
      role: role.trim(),
      interests,
    });
  }

  const fieldLabelClass =
    'font-mono text-[10px] uppercase tracking-[0.14em] text-muted/90';
  const inputClass =
    'mt-2 w-full border-0 border-b border-line bg-transparent pb-2 text-[15px] text-ink placeholder:text-muted/45 focus:border-accent focus-visible:outline-none';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={fieldLabelClass}>
            Name
          </label>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError(null);
            }}
            maxLength={80}
            placeholder="What should we call you?"
            autoComplete="name"
            autoFocus={autoFocus}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${uid}-name-error` : undefined}
            className={cn(inputClass, nameError && 'border-watch/70')}
          />
          {nameError ? (
            <p id={`${uid}-name-error`} className="mt-2 text-[11.5px] text-watch">
              {nameError}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${uid}-role`} className={fieldLabelClass}>
            What you do
          </label>
          <input
            id={`${uid}-role`}
            type="text"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            maxLength={120}
            placeholder="Designer, student, parent…"
            autoComplete="organization-title"
            className={inputClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className="sr-only">Interests</legend>
        <div className="flex items-baseline justify-between gap-3">
          <span className={fieldLabelClass} aria-hidden="true">
            Interests
          </span>
          <span className="font-mono text-[10px] tabular text-muted/60">
            {interests.length}/{MAX_INTERESTS}
          </span>
        </div>
        <p className="mt-1.5 text-[12px] leading-5 text-muted/80">
          {compact
            ? 'A few things you are curious about. This shapes your sparks.'
            : 'Pick a few things you are curious about. They shape what the sparks suggest.'}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {interests.map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 py-1 pl-2.5 pr-1.5 text-[12px] text-[#a7f3d0]"
            >
              {interest}
              <button
                type="button"
                onClick={() => removeInterest(interest)}
                aria-label={`Remove ${interest}`}
                className="rounded-full p-0.5 text-accent/70 transition-colors hover:bg-accent/15 hover:text-[#d1fae5]"
              >
                <X size={11} strokeWidth={2} aria-hidden="true" />
              </button>
            </span>
          ))}

          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addInterest(suggestion)}
              className="inline-flex items-center gap-1 rounded-full border border-line py-1 pl-2 pr-2.5 text-[12px] text-muted transition-colors hover:border-muted/40 hover:text-ink"
            >
              <Plus size={11} strokeWidth={1.8} aria-hidden="true" />
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <label htmlFor={`${uid}-interest`} className="sr-only">
            Add your own interest
          </label>
          <input
            id={`${uid}-interest`}
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault();
                addInterest(draft);
              }
            }}
            maxLength={40}
            placeholder="Add your own"
            className="h-9 min-w-0 flex-1 rounded-md border border-line bg-canvas/40 px-3 text-[12.5px] text-ink placeholder:text-muted/45 transition-colors focus:border-accent focus-visible:outline-none"
          />
          <button
            type="button"
            onClick={() => addInterest(draft)}
            disabled={!draft.trim()}
            className="h-9 rounded-md border border-line px-3 text-[12px] text-muted transition-colors hover:border-muted/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add
          </button>
        </div>
        {interestError ? (
          <p className="mt-2 text-[11.5px] text-watch" role="status">
            {interestError}
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-col gap-4 border-t border-line/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-5 text-muted/70">
          Profile and progress are stored only in this browser.
        </p>
        <button type="submit" className={cn(PRIMARY_BUTTON, 'w-full sm:w-auto')}>
          {submitLabel}
          <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
