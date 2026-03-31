# Pace

Pace is a dark, minimal discipline app built with Expo Router, TypeScript, Zustand, Supabase, and Expo Notifications. The MVP is designed around one loop:

1. plan the day realistically,
2. follow the plan with light reminders,
3. review the day at night,
4. restructure tomorrow without dumping everything forward.

## 1. Project Architecture Summary

- `Expo Router` drives navigation with a simple auth, onboarding, and tab flow.
- `Supabase` handles email/password auth plus Postgres persistence with RLS.
- `Zustand` keeps session, profile, tasks, reviews, and missed reasons in focused stores.
- `Rule-based utilities` handle day planning, night review summaries, rescheduling, and stats.
- `Expo Notifications` schedules a small set of local reminders using the user’s chosen tone.
- `Reusable UI components` keep the screens compact and consistent.

## 2. Folder Structure

```text
pace/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── settings.tsx
│   │   └── stats.tsx
│   ├── task/
│   │   ├── [id].tsx
│   │   └── new.tsx
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── night-review.tsx
│   ├── onboarding.tsx
│   └── sign-in.tsx
├── components/
│   ├── button.tsx
│   ├── card.tsx
│   ├── chip-group.tsx
│   ├── empty-state.tsx
│   ├── screen.tsx
│   ├── segmented-control.tsx
│   ├── stat-tile.tsx
│   ├── status-badge.tsx
│   ├── task-card.tsx
│   ├── task-form.tsx
│   └── text-field.tsx
├── lib/
│   ├── constants.ts
│   ├── theme.ts
│   └── supabase/
│       ├── client.ts
│       └── queries.ts
├── stores/
│   ├── auth-store.ts
│   ├── profile-store.ts
│   └── task-store.ts
├── supabase/
│   ├── demo_seed.sql
│   └── schema.sql
├── types/
│   ├── domain.ts
│   └── supabase.ts
├── utils/
│   ├── date.ts
│   ├── demo-data.ts
│   ├── notifications.ts
│   ├── planning.ts
│   ├── reschedule.ts
│   ├── review.ts
│   └── stats.ts
├── .env.example
├── app.json
├── babel.config.js
├── package.json
└── tsconfig.json
```

## 3. Supabase SQL Schema

The full schema is in [`supabase/schema.sql`](./supabase/schema.sql).

It includes:

- `profiles`
- `tasks`
- `task_logs`
- `daily_reviews`
- `missed_task_reasons`
- enum types for task state and tone settings
- indexes for common dashboard and review queries
- `updated_at` triggers
- RLS on every user-owned table
- policies restricting reads/writes to `auth.uid()`

Optional demo SQL is in [`supabase/demo_seed.sql`](./supabase/demo_seed.sql).

## 4. App Code Files

### Navigation and Flow

- `app/index.tsx`: routes users to auth, onboarding, or the app
- `app/sign-in.tsx`: email/password sign in and sign up
- `app/onboarding.tsx`: baseline schedule, goal, hours, tone, strictness
- `app/(tabs)/index.tsx`: Today screen with planning, task actions, and review entry
- `app/night-review.tsx`: nightly review and missed-task reason capture
- `app/(tabs)/stats.tsx`: completion stats and recent review summaries
- `app/(tabs)/settings.tsx`: settings, demo seed, onboarding reset, sign out
- `app/task/new.tsx` and `app/task/[id].tsx`: task creation and editing

### State

- `stores/auth-store.ts`: session bootstrap, auth actions, and user-data hydration
- `stores/profile-store.ts`: onboarding profile fetch/save/reset
- `stores/task-store.ts`: tasks, reviews, planning, status updates, and night review flow

### Data Layer

- `lib/supabase/client.ts`: typed Supabase client for React Native
- `lib/supabase/queries.ts`: row mapping and all DB operations

### UI

- `components/task-form.tsx`: shared task editor
- `components/task-card.tsx`: Today task card with action buttons
- `components/button.tsx`, `components/card.tsx`, `components/segmented-control.tsx`, `components/chip-group.tsx`: reusable building blocks

## 5. Utility Logic

Rule-based planning and review helpers live in `utils/`.

- `utils/planning.ts`
  - `getTasksForDate()`
  - `suggestDailyPlan()`
  - prioritizes critical tasks, frog tasks, overdue work, repeats, and realistic daily capacity
  - reduces late-evening load if history suggests wrong timing or low energy

- `utils/review.ts`
  - `calculateCompletionRate()`
  - `buildNightReviewSummary()`
  - finds strongest and weakest completion windows and builds the nightly reflection text

- `utils/reschedule.ts`
  - `suggestBetterTimeSlot()`
  - `rescheduleMissedTasks()`
  - reschedules unfinished tasks realistically and suggests splitting oversized work

- `utils/stats.ts`
  - `buildStatsSnapshot()`
  - calculates today rate, 7-day rate, streak, total completed count, best time block, and common miss reason

- `utils/date.ts`
  - date formatting, time parsing, and scheduling helpers

- `utils/demo-data.ts`
  - local demo profile and tasks for development testing

## 6. Notification Logic

Notification helpers live in `utils/notifications.ts`.

Implemented behavior:

- morning reminder
- task reminder 10 minutes before start
- task start reminder at planned time
- nightly review reminder
- tone-aware copy for `soft`, `balanced`, and `strict`
- capped scheduling so the app does not over-notify
- full reschedule flow after onboarding, planning, task edits, and night review

## 7. Setup Instructions

### Prerequisites

- Node.js 20+
- npm 10+
- Expo Go or iOS/Android simulator
- A Supabase project

### Install

```bash
npm install
```

### Environment

```bash
cp .env.example .env.local
```

Set:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### Supabase

1. Create a Supabase project.
2. Enable Email auth.
3. Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL editor.
4. Optionally run [`supabase/demo_seed.sql`](./supabase/demo_seed.sql) after replacing `YOUR_USER_ID`.

### Start the app

```bash
npm start
```

Useful commands:

```bash
npm run typecheck
npm run ios
npm run android
npm run site:dev
npm run site:build
```

### Standalone Website

- A separate marketing website now lives in [`website`](./website).
- It is built with Next.js App Router, TypeScript, and Framer Motion.
- For Vercel, import this repo and set the Root Directory to `website`.
- Website-specific instructions are in [`website/README.md`](./website/README.md).

### Notifications

- Local notifications require device permissions.
- On iOS, task reminders are best tested on a real device.
- The app automatically re-schedules reminders after major planning changes.

## 8. Next-Step Suggestions for V2

- Add guest mode with later account linking.
- Add weekly planning and recovery planning for overloaded weeks.
- Track completion windows from `task_logs` more deeply instead of current task snapshots.
- Add smarter recurring-task handling with parent templates instead of task duplication.
- Add calendar/time pickers for a more polished scheduling flow.
- Add “split this task” generation directly in the night review UI.
- Add team-safe analytics, offline caching, and optimistic sync handling.
