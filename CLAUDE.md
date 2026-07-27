# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Before writing any code

This project pins a Next.js version with breaking changes relative to training data (APIs, conventions, and file structure may differ). Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code, and heed any deprecation notices.

## Commands

```bash
npm run dev         # start dev server
npm run build        # production build
npm run lint          # eslint
npm run typecheck   # tsc --noEmit
npm run format        # prettier --write "**/*.{ts,tsx}"
```

There is no test runner configured in this repo (no jest/vitest). Do not assume one exists.

Adding a new shadcn UI primitive:

```bash
npx shadcn@latest add <component>
```

This places generated components under `components/ui/`.

## Architecture

### Stack

Next.js App Router (`app/`) + React 19 + TypeScript, Tailwind v4, shadcn/ui (`style: base-nova`), Firebase (Auth + Firestore) as the only backend.

Important: the shadcn/ui primitives in this repo (`components/ui/*`) are built on **`@base-ui/react`**, not Radix. APIs differ from the Radix-based shadcn components you may know — e.g. `Select.Value` renders the raw selected value by default and needs an explicit `children` render function (`(value) => label`) to display a label instead of the raw value; composition uses base-ui's `render` prop pattern (see `PopoverTrigger`/`Icon` usage in `components/ui/select.tsx` and `components/ui/popover.tsx`) rather than Radix's `asChild`. When adding/editing `components/ui/*`, check the installed base-ui API instead of assuming Radix semantics.

### Auth

- `lib/firebase.ts` initializes a single Firebase app instance (`auth`, `db` exports). Config falls back to hardcoded project values if `NEXT_PUBLIC_FIREBASE_*` env vars are unset (see `.env.example`).
- `components/auth-provider.tsx` wraps the app in a React context (`useAuth()`) backed by `onAuthStateChanged`, exposing `user`, `loading`, `signInWithEmail`, `signInWithGoogle`, `signOut`.
- `components/auth-guard.tsx` redirects to `/login` when there is no authenticated user; it wraps the dashboard route group's children in `app/(dashboard)/layout.tsx`.
- All dashboard routes live under the `app/(dashboard)/` route group and share the sidebar layout + `AuthGuard`.

### Feature modules (`features/`)

Feature-specific code (not generic UI) lives under `features/<feature>/`, separate from `components/` (shared/generic UI) and `app/` (routing). The `tasks` feature is the reference pattern for any new feature:

```
features/tasks/
  types.ts               # domain types + string-union "enums" (TaskStatus, TaskPriority) as const objects
  lib/
    validation.ts        # zod schema + react-hook-form defaults for the task form
    constants.ts         # STATUS_OPTIONS/PRIORITY_OPTIONS (for <Select>) and STATUS_LABELS/PRIORITY_LABELS (value -> label maps)
    comments.ts           # pure helpers (e.g. building a comment reply tree from a flat list)
  services/
    task-service.ts       # all Firestore reads/writes for this feature (collection refs, onSnapshot subscriptions, CRUD)
  hooks/
    use-tasks.ts           # subscribes to Firestore via useSyncExternalStore, scoped to the current user
    use-task-comments.ts
  components/
    *-dialog.tsx           # add/update/delete/detail dialogs
    task-form-fields.tsx    # shared form fields used by both add and update dialogs
    tasks-table.tsx, filter-bar.tsx, comment-item.tsx, date-picker-field.tsx
```

Key conventions to follow when extending `tasks` or adding a new feature:

- Firestore access is centralized in `services/*-service.ts`; components and hooks never call `firebase/firestore` directly. Realtime data uses `onSnapshot`; one-off reads/writes use plain `getDoc`/`addDoc`/`updateDoc`/`deleteDoc`.
- Firestore documents have no schema enforcement, so service-layer `to*()` converters (e.g. `toTask`, `toComment` in `task-service.ts`) coerce raw doc data into typed domain objects and are the single place that tolerates missing/malformed fields.
- Deleting a task must explicitly delete its `comments` subcollection first (Firestore doesn't cascade-delete subcollections) — see `deleteTask` in `task-service.ts`.
- `use-tasks.ts` subscribes/unsubscribes from Firestore based on listener refcounting via `useSyncExternalStore`, not a plain `useEffect` + `useState`; follow this pattern for other realtime collections so multiple components can share one subscription.
- Domain "enums" (`TaskStatus`, `TaskPriority`) are `as const` objects with string values, not TS `enum`, paired with a `*_OPTIONS` array (for populating `<Select>`) and a `*_LABELS` record (for value -> display-label lookups, needed because of the base-ui `Select.Value` behavior above). Follow this pair-of-maps pattern for any other status/category field instead of switch statements.
- Form validation uses `zod` + `@hookform/resolvers/zod` + `react-hook-form`; cross-field rules (e.g. due date must be after start date) go in a top-level `.refine()` on the schema, with `path` pointing at the field that should show the error.
- Add/update dialogs for the same entity share one `*-form-fields.tsx` component driven by the RHF `control`/`errors` props, rather than duplicating field JSX per dialog.
- Required fields get a visual required marker in their `FieldLabel` (see `RequiredMark` in `task-form-fields.tsx`); keep this consistent with what's actually `required`/`min(1)` in the zod schema.

### Path aliases

`@/*` maps to the repo root (see `tsconfig.json` / `components.json`), e.g. `@/components/ui/button`, `@/lib/utils`, `@/features/tasks/...`.
