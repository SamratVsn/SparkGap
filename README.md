# SparkGap

> You don't always need a plan. Sometimes you just need a little spark.

SparkGap is a quiet, single-column free-time companion. Pick how much time you have, ask for a set of small things worth doing when you want them, and tick off the ones you actually do. A check is saved to your history immediately. It is local-first, account-free, and deliberately unhurried.

## What it does

- **Suggestions only when you ask.** The home screen stays quiet on load, after onboarding, and after changing the gap. Pressing "Suggest something" is the only thing that generates a set.
- **A broad checklist, not a single prompt.** Nine ideas — three Watch, three Read, and three Build — sized to the gap you actually have (5, 15, 30, or 60 minutes).
- **Personal, not generic.** Gemini sees your role and every selected interest, and is told to make each one visible in the subject or method rather than as a label. It also sees the titles you have already been shown, so a new set avoids repeating them.
- **Check, don't start a session.** No focus timer, no "take this spark", no second confirmation. Ticking an idea records it and its estimated minutes.
- **History that stays visible.** Every check lands in "Checked off" with its date, category, and minutes. If a checked idea appears again the same day, it is already ticked; previous days remain in the history.
- **Undo a mistake.** The confirmation toast includes an undo that restores the previous stats snapshot.
- **Gentle streaks.** A first check each local calendar day extends the streak. Further checks that day add minutes but do not inflate it.
- **No dead ends.** If Gemini is not configured, offline, or returns something unusable, SparkGap falls back to nine well-written handpicked ideas and says so.
- **Everything persists locally.** Profile, streak, today's minutes, and the entire check history live in `localStorage`. There is no app backend or account.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| Icons | `lucide-react` |
| AI | Official `@google/genai` SDK |
| Persistence | Browser `localStorage` only |

## Getting started

Requires Node.js 20.19+ (Node 24 recommended) and npm.

```bash
npm install
cp .env.example .env
# Add your key to .env:
# VITE_GEMINI_API_KEY=...
npm run dev
```

Open the local Vite URL, fill in a name, a little context, and a few interests. The app is usable immediately: the home screen stays quiet until you ask for a set. If Gemini is not configured or unavailable, nine handpicked ideas appear instead and the app says so.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run typecheck` | TypeScript project check (strict, no emit) |
| `npm run build` | Typecheck and produce a production build |
| `npm run preview` | Preview the production build |

## Gemini integration

All AI interaction lives in [`src/services/gemini.ts`](src/services/gemini.ts). It:

- reads `VITE_GEMINI_API_KEY` from the environment;
- sends the profile's role and every selected interest into the prompt, with explicit rules that each interest must shape at least one idea;
- sends previously suggested and checked titles as a do-not-repeat list;
- requests exactly nine ideas — three per category — with a response schema;
- retries transient `429`/`5xx` capacity spikes up to four times with backoff before giving up;
- validates the response defensively (shape, category, text lengths, minutes, duplicate titles);
- accepts at least two usable ideas per category before considering the response complete, so a nearly complete response is not thrown away;
- falls back to curated ideas for missing keys, network failures, or malformed responses;
- rotates a wider curated pool on each fallback request, preferring ideas you have not just seen;
- keeps the rest of the app free of SDK imports and loads `@google/genai` on demand.

### Model note

The brief asks for **`gemini-2.5-flash`**, and that is always the first model requested. During development, Google's API reported that `gemini-2.5-flash` is no longer available to newly created API keys and recommended `gemini-3.5-flash-lite`. To keep the product working when 2.5 has been retired, the service retries **once** with `gemini-3.5-flash-lite` only when the API explicitly returns a model-not-found / no-longer-available response. The working model is remembered for the session. Any other error goes straight to the curated fallback.

This keeps the required model as the primary path while avoiding a broken experience on newer keys. If you have access to `gemini-2.5-flash`, it is used automatically.

### Security — read this

`VITE_*` variables are compiled into the browser bundle. **A client-side Gemini key is visible to anyone who opens the app, inspects the network tab, or reads the built files.** That is acceptable only for a local demo or a trusted internal tool.

For production:

1. Never ship a long-lived Gemini key to the browser.
2. Put the key in a small backend or serverless function, and have the client call that endpoint.
3. Add authentication, per-user quotas, rate limiting, abuse monitoring, and request validation server-side.
4. Consider ephemeral tokens or a provider gateway designed for untrusted clients.
5. Keep prompts and safety rules under server control.

Do not commit `.env` — it is already in `.gitignore`. `.env.example` contains no secret.

## Local data model

Only two storage keys are used:

### `sparkgap_profile`

```ts
interface UserProfile {
  name: string;
  role: string;
  interests: string[];
}
```

### `sparkgap_stats`

```ts
interface Takeaway {
  id: string;
  category: 'Watch' | 'Read' | 'Build';
  title: string;
  minutes: number;
  note: string;
  completedAt: string;
}

interface UserStats {
  streak: number;
  lastCompletedDate: string | null;
  todayDate: string;
  todayMinutes: number;
  takeaways: Takeaway[];
}
```

A check creates a `Takeaway` with the idea's estimated minutes. `note` remains in the shape for stored records created before the checklist redesign; new checks leave it empty. Each check gets a unique id, while the visible tick state is scoped to the current local day and matched by category + title. The same activity can be checked again on a later day, and every check remains in the history.

[`src/lib/storage.ts`](src/lib/storage.ts) centralizes reads and writes:

- safe JSON parsing and field-level validation;
- sensible defaults for first-time users;
- corrupted or partially invalid data degrades to safe defaults without breaking the UI;
- invalid takeaways are dropped individually so one bad record does not erase the history;
- localStorage failures (private mode, quota, disabled storage) are swallowed so the session keeps working in memory;
- normalization writes only when the calendar day has rolled over; every other write corresponds to a real user action.

**Clear all data** in Profile and settings removes both keys and reloads the app. There is no other hidden storage.

## Daily rollover and streaks

The date logic in [`src/lib/date.ts`](src/lib/date.ts) uses the browser's local calendar date (`YYYY-MM-DD`), never a UTC conversion.

On load, and while the app stays open across midnight, SparkGap:

1. Compares `todayDate` with the current local date.
2. Resets `todayMinutes` to `0` on a new day.
3. Preserves the existing streak and every historical check.

A single function, [`recordCompletion`](src/lib/stats.ts), owns completion. It normalizes the day, computes the streak, appends the check, and returns the new state in one pass:

| Previous completion | Result |
| --- | --- |
| Yesterday | Streak increments |
| Today | Streak is preserved |
| Earlier than yesterday | Streak restarts at 1 |
| None | Streak starts at 1 |

An activity already checked today is rejected as a duplicate before any mutation. The same activity can be checked again on a later day, adding a new entry to the history. The confirmation toast offers a five-second undo that restores the previous stats snapshot.

## Architecture

```text
src/
  components/          UI primitives and product surfaces
    CheckHistory.tsx   Reverse-chronological check history
    Header.tsx         Profile and streak chips
    SparkList.tsx      Grouped, checkable idea list
    TimeGapPicker.tsx  Duration pills
    ...
  data/                Curated fallback ideas
  hooks/               Small hooks such as the local clock
  lib/
    categoryMeta.ts    Category colors, icons, labels
    date.ts            Local dates, formatting, clock strings
    stats.ts           Central completion + streak logic
    storage.ts         Validated localStorage access
    styles.ts          Shared button treatments
    utils.ts           cn(), ids, stable spark keys
  services/
    gemini.ts          Isolated GenAI integration + fallback model handling
  App.tsx              Orchestration and product state
  index.css            Tailwind theme, texture, motion, dialog styling
  types.ts             Shared TypeScript contracts
```

No state-management library, component kit, database, authentication, or app server. Gemini's SDK is loaded on demand, so it does not weigh down the first paint.

## Design system

- Canvas `#0C0E12`, elevated surfaces `#151921`, borders `#232936`
- Primary text `#F3F4F6`, secondary `#8B949E`
- Accent `#10B981`; Watch `#FB7185`; Read `#38BDF8`; Build `#A78BFA`
- Inter for the interface, JetBrains Mono for time, streaks, metadata, and counters
- A centered 720px single column, a calm "Got a spare moment?" hero, and one main emerald moment per screen
- A quiet dot-grid and top glow provide texture without visual noise

Motion is limited to one entrance reveal, the toast, and state changes the user causes. `prefers-reduced-motion` disables those effects.

## Accessibility

- Semantic headings, labels, fieldsets, and lists
- Native checkboxes with visible custom indicators; the whole row is a large label target
- Visible emerald focus rings; native `<dialog>` for settings (Escape, backdrop click, focus trapping)
- Live status for idea loading, check counts, and toast announcements
- Color is never the only signal for category or completion
- Responsive from 390px up; no horizontal overflow
- Checkable rows and controls remain clear at mobile sizes

## Verification

Before shipping, run:

```bash
npm run typecheck
npm run build
```

The checklist and persistence flow was additionally exercised directly: nine initial ideas, checking an item, estimated minutes and first-day streak, undo restoring the prior snapshot, re-checking, a full reload retaining the tick and history, and Gemini returning nine personalised ideas after the 2.5 → 3.5 model fallback. Two consecutive prompted sets were compared and shared no titles; the generated ideas visibly reflected the role (product designer) and the selected interests (design, typography, systems thinking). Fallback sets were also checked for rotation, so a repeated prompt does not return the same nine ideas. The completion and rollover rules were also checked for yesterday continuation, same-day preservation, stale restart, new-day minute reset with history retained, duplicate rejection, malformed storage, and profile sanitization. The ticked state is daily, so the same ideas are available again on the next local day while the history keeps every prior check.

## License

This project was built as a focused product exercise. Add a license before distributing it.
