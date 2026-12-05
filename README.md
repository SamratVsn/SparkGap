# SparkGap

> You don't always need a plan. Sometimes you just need a little spark.

SparkGap is a quiet, single-column free-time companion. Pick how much time you have, get three small things worth doing, start a focus timer, and keep a one-line takeaway. It is local-first, account-free, and deliberately unhurried.

## What it does

- **Three sparks, three modes.** One Watch, one Read, and one Build idea, sized to the gap you actually have (5, 15, 30, or 60 minutes).
- **Personal, not generic.** Gemini sees your role, interests, and recent takeaways, then suggests things you can start without buying anything or going anywhere.
- **A focus timer, not a productivity dashboard.** Start a spark, pause, finish early, and log the minutes you actually spent.
- **Takeaways that stay.** Save one line about what stayed with you. It lands in a quiet reverse-chronological log.
- **Gentle streaks.** A first completion each local calendar day extends the streak. Further completions that day add minutes but do not inflate it.
- **No dead ends.** If Gemini is not configured, offline, or returns something unusable, SparkGap falls back to well-written handpicked starters and says so.
- **Everything persists locally.** Profile, streak, today's minutes, and the entire takeaway log live in `localStorage`. There is no app backend or account.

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

Open the local Vite URL, fill in a name, a little context, and a few interests. The app is usable immediately: handpicked starters appear while Gemini is idle or unavailable.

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
- requests exactly three ideas, one per category, with a response schema;
- validates the response defensively (shape, category, text lengths, minutes);
- falls back to curated sparks for missing keys, network failures, or malformed responses;
- keeps the rest of the app free of SDK imports.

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

[`src/lib/storage.ts`](src/lib/storage.ts) centralizes reads and writes:

- safe JSON parsing and field-level validation;
- sensible defaults for first-time users;
- corrupted or partially invalid data degrades to safe defaults without breaking the UI;
- invalid takeaways are dropped individually so one bad record does not erase the log;
- localStorage failures (private mode, quota, disabled storage) are swallowed so the session keeps working in memory;
- normalization writes only when the calendar day has rolled over; every other write corresponds to a real user action.

**Clear all data** in Profile and settings removes both keys and reloads the app. There is no other hidden storage.

## Daily rollover and streaks

The date logic in [`src/lib/date.ts`](src/lib/date.ts) uses the browser's local calendar date (`YYYY-MM-DD`), never a UTC conversion.

On load, and while the app stays open across midnight, SparkGap:

1. Compares `todayDate` with the current local date.
2. Resets `todayMinutes` to `0` on a new day.
3. Preserves the existing streak and every historical takeaway.

A single function, [`recordCompletion`](src/lib/stats.ts), owns completion. It normalizes the day, computes the streak, appends the takeaway, and returns the new state in one pass:

| Previous completion | Result |
| --- | --- |
| Yesterday | Streak increments |
| Today | Streak is preserved |
| Earlier than yesterday | Streak restarts at 1 |
| None | Streak starts at 1 |

A completion whose spark `id` is already in the log is rejected as a duplicate, before any mutation. The UI also disables saved sparks, and the save button guards against rapid double clicks. Minutes are the real elapsed focus time, rounded up, with a one-minute minimum.

## Architecture

```text
src/
  components/          UI primitives and product surfaces
  data/                Curated fallback sparks
  hooks/               Small hooks such as the local clock
  lib/
    categoryMeta.ts    Category colors, icons, labels
    date.ts            Local dates, formatting, clock strings
    stats.ts           Central completion + streak logic
    storage.ts         Validated localStorage access
    styles.ts          Shared button treatments
    utils.ts           cn(), ids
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
- A centered 720px single column, generous vertical rhythm, hairline dividers, and one main emerald moment per screen
- A quiet dot-grid and top glow provide texture without visual noise

Motion is limited to one entrance reveal, the toast, and state changes the user causes. `prefers-reduced-motion` disables those effects.

## Accessibility

- Semantic headings, labels, fieldsets, and lists
- Visible emerald focus rings; native `<dialog>` for settings (Escape, backdrop click, focus trapping)
- Live status for spark loading and toast announcements
- Color is never the only signal for category or completion
- Responsive from 390px up; no horizontal overflow
- Timer and controls remain clear at mobile sizes

## Verification

Before shipping, run:

```bash
npm run typecheck
npm run build
```

The completion and rollover rules were additionally exercised directly: first completion, yesterday continuation, same-day preservation, stale restart, new-day minute reset with history retained, duplicate no-op, malformed storage, and profile sanitization.

## License

This project was built as a focused product exercise. Add a license before distributing it.
