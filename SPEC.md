# ZeroTask - Specification

## Overview

A personal to-do web application inspired by the Inbox Zero email methodology. Tasks flow through a simple, intentional lifecycle: land in the inbox, get processed (done, tagged, or snoozed), and move to done. The UI looks and feels like an email client — two-panel layout, keyboard shortcuts, inbox count badge, and task threading via lineage trees.

| Aspect | Description |
|---|---|
| **Project Name** | ZeroTask |
| **Users** | Single user, personal productivity tool |
| **User Goal** | Maintain a clean, intentional task inbox using Inbox Zero principles |
| **Developer Goal** | Build a fast, self-contained web app with a great keyboard-driven UX |
| **Language/Stack** | TypeScript, Next.js 14 (App Router), SQLite via Drizzle ORM, Tailwind CSS |
| **Boundary Strategy** | TypeScript strict mode, Zod schemas at API boundaries, Vitest integration tests |

---

## Execution Plan

| Phase | Milestone | Description |
|---|---|---|
| M0 | Project Setup | Initialize Next.js app, folder structure, all dependencies |
| M1 | Database & Core API | SQLite schema via Drizzle, all task CRUD and action endpoints |
| M2 | App Shell & Task List | Email-client layout, inbox/done views, list with preview/badge/overdue |
| M3 | Task Detail & Actions | Detail pane, mark done, tag waiting/reference, snooze |
| M4 | Follow-up Tasks & Lineage | Create follow-up tasks, lineage tree view |
| M5 | Keyboard Shortcuts & Quick Capture | Shortcuts, compose modal, final polish |
| M6 | Snoozed View | Dedicated sidebar view for snoozed tasks, sorted by resurface date |
| M7 | Table View | Sortable table layout with Title, Tag, Created, Modified columns |
| M8 | Collapsible Lineage Tree | Collapse/expand ancestors and follow-ups like email threads |

---

## Milestones

> **⛔ STOP RULE:** Complete ONE sub-milestone, then STOP and wait for user review. Do not continue to the next sub-milestone without approval.

---

### M0 - Project Setup

> **Architecture Note:** Next.js App Router with TypeScript strict mode. API routes live in `app/api/`. Boundary contracts live in `contracts/`. Drizzle handles SQLite via `better-sqlite3`. Tailwind for styling. Vitest for tests.

#### M0.1 - Initialize project and folder structure
- [x] Scaffold Next.js 14 app with TypeScript in `zerotask/` using `create-next-app`
- [x] Configure `tsconfig.json` for strict mode
- [x] Install dependencies: `drizzle-orm`, `better-sqlite3`, `@types/better-sqlite3`, `zod`
- [x] Install dev dependencies: `drizzle-kit`, `vitest`, `@vitejs/plugin-react`, `@vitest/ui`
- [x] Install `tailwindcss`, `postcss`, `autoprefixer` and configure Tailwind
- [x] Create folder structure: `contracts/`, `src/db/`, `src/services/`, `src/components/`, `tests/integration/`
- [x] Create `src/db/client.ts` — singleton better-sqlite3 connection pointing to `zerotask.db`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M0.2 - Database schema and migrations
- [x] 🔒 Define `TaskRow` schema in `contracts/task.ts` — Zod schema matching the DB shape
- [x] Create `src/db/schema.ts` — Drizzle schema for `tasks` table with all columns
- [x] Create `drizzle.config.ts` — Drizzle Kit config pointing to `zerotask.db`
- [x] Run `drizzle-kit generate` to produce migration files in `src/db/migrations/`
- [x] Create `src/db/migrate.ts` — runs migrations on startup
- [x] Wire migration into `src/db/client.ts` so DB is always up to date on boot
- [x] 🧪 Write integration test in `tests/integration/db.test.ts` — verifies DB file is created, `tasks` table exists, and a row can be inserted and retrieved
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M1 - Database & Core API

> **Architecture Note:** All API routes are Next.js Route Handlers in `app/api/tasks/`. Each route validates input with Zod before touching the DB. Services in `src/services/` encapsulate DB logic and are tested via integration tests. Snooze resurface is handled at query time — any task with `snooze_until <= now` is treated as inbox-visible.

#### M1.1 - Task service contracts
- [x] 🔒 Define `Task` (app-level), `CreateTaskInput`, `UpdateTaskInput`, `TaskAction` union in `contracts/task.ts`
- [x] 🔒 Define `TaskService` interface in `contracts/task_service.ts` — methods: `create`, `getById`, `list`, `update`, `markDone`, `tag`, `snooze`, `delete`
- [x] 🔒 Define `ApiResponse<T>` and `ApiError` schemas in `contracts/api.ts`
- [x] 🧪 Write integration test stubs in `tests/integration/task_service.test.ts` — one test per `TaskService` method (all failing initially)
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M1.2 - Task service implementation
- [x] Create `src/services/task_service.ts` implementing `TaskService` interface against Drizzle/SQLite
- [x] Implement `create(input: CreateTaskInput): Task` — inserts task, defaults status to `inbox`
- [x] Implement `getById(id: string): Task | null`
- [x] Implement `list(view: 'inbox' | 'done'): Task[]` — inbox query excludes snoozed tasks where `snooze_until > now`
- [x] Implement `update(id: string, input: UpdateTaskInput): Task`
- [x] Implement `markDone(id: string): Task` — sets status to `done`, clears tag if `waiting`
- [x] Implement `tag(id: string, tag: 'waiting' | 'reference' | null): Task` — reference tag also moves task to done
- [x] Implement `snooze(id: string, until: Date): Task` — sets `snooze_until`, keeps in inbox
- [x] Implement `delete(id: string): void`
- [x] 🧪 Make all integration tests in `task_service.test.ts` pass
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M1.3 - API route handlers
- [x] Create `app/api/tasks/route.ts` — `GET /api/tasks?view=inbox|done` and `POST /api/tasks`
- [x] Create `app/api/tasks/[id]/route.ts` — `GET`, `PATCH`, `DELETE` by ID
- [x] Create `app/api/tasks/[id]/done/route.ts` — `POST` to mark done
- [x] Create `app/api/tasks/[id]/tag/route.ts` — `POST` to set/clear tag
- [x] Create `app/api/tasks/[id]/snooze/route.ts` — `POST` with `until` date
- [x] Create `app/api/tasks/[id]/followup/route.ts` — `POST` to create a follow-up task linked to parent
- [x] All routes validate input with Zod and return `ApiResponse<T>` or `ApiError`
- [x] 🧪 Write integration tests in `tests/integration/api.test.ts` — test each route with valid and invalid input
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M2 - App Shell & Task List

> **Architecture Note:** Email-client layout: narrow left sidebar (Inbox / Done counts), main list panel, right detail panel. List panel shows tasks with title, description snippet, tag badge, due date, overdue highlight. Inbox count badge on sidebar shows number of non-snoozed inbox tasks. State managed with React `useState` + `useEffect` with SWR or plain fetch. No external state library.

#### M2.1 - App shell layout
- [x] Create `src/components/Layout.tsx` — three-panel email-client layout using Tailwind (sidebar + list + detail)
- [x] Create `src/components/Sidebar.tsx` — "Inbox" and "Done" nav links with count badges
- [x] Create `app/page.tsx` — root page rendering Layout with default view = inbox
- [x] Create `src/hooks/useTasks.ts` — custom hook fetching tasks from `GET /api/tasks?view=inbox|done`, exposes `tasks`, `loading`, `error`, `refresh`
- [x] Wire Sidebar counts to `useTasks` inbox count
- [x] Apply base Tailwind theme — dark or light, email-client aesthetic (dense, readable, monospace hints)
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M2.2 - Task list with preview, badges, overdue
- [x] Create `src/components/TaskList.tsx` — renders list of tasks, accepts `tasks[]` and `onSelect(task)` prop
- [x] Create `src/components/TaskListItem.tsx` — shows title, description snippet (first 80 chars), tag badge (waiting/reference), due date, overdue highlight (red tint if due_date < today)
- [x] Add `waiting` tag badge (amber) and `reference` tag badge (blue) styling
- [x] Highlight selected task row (email-style active state)
- [x] Show empty state message when inbox is empty ("Inbox zero 🎉")
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M3 - Task Detail & Actions

> **Architecture Note:** Detail panel shows full task, editable fields (title, description, due date) with auto-save on blur. Action buttons and keyboard shortcuts trigger API calls and refresh the task list. Snooze opens a small date picker popover.

#### M3.1 - Task detail pane
- [x] Create `src/components/TaskDetail.tsx` — full task view: title (editable), description (editable textarea), due date picker, tag badge, parent task link (if any), created date
- [x] Wire title and description to `PATCH /api/tasks/:id` on blur (auto-save)
- [x] Wire due date to `PATCH /api/tasks/:id` on change
- [x] Show parent task as a clickable link if `parent_id` exists
- [x] Show "No task selected" placeholder when nothing is selected in detail pane
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M3.2 - Task actions (done, tag, snooze)
- [x] Create `src/components/TaskActions.tsx` — action bar with buttons: "Mark Done" (`e`), "Waiting" (`w`), "Reference" (`f`), "Snooze" (`s`)
- [x] Wire "Mark Done" to `POST /api/tasks/:id/done` then refresh list and clear selection
- [x] Wire "Waiting" to `POST /api/tasks/:id/tag` with `{ tag: 'waiting' }` — task stays in inbox
- [x] Wire "Reference" to `POST /api/tasks/:id/tag` with `{ tag: 'reference' }` — task moves to done
- [x] Create `src/components/SnoozePopover.tsx` — date picker popover, on confirm calls `POST /api/tasks/:id/snooze`
- [x] Show snoozed tasks with a clock icon and snooze date in the detail pane
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M4 - Follow-up Tasks & Lineage

> **Architecture Note:** Follow-up tasks are created via `POST /api/tasks/:id/followup`. They are linked via `parent_id`. The lineage tree is fetched recursively from the DB (up to 5 levels deep). The tree is rendered in the detail pane as a collapsible thread, similar to an email thread view.

#### M4.1 - Follow-up task creation
- [x] Add "Follow-up" button (`r`) to `TaskActions.tsx`
- [x] Create `src/components/FollowUpModal.tsx` — modal pre-filled with parent task title as context, allows entering follow-up title and optional description
- [x] Wire modal confirm to `POST /api/tasks/:id/followup` — creates new inbox task with `parent_id` set
- [x] New follow-up task appears in inbox immediately after creation
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M4.2 - Lineage tree view
- [x] Add `getTree(id: string): TaskTree` method to `TaskService` — fetches task + all ancestors (walk `parent_id` up) + all descendants (walk children down)
- [x] 🔒 Define `TaskTree` type in `contracts/task.ts` — `{ task: Task, parent: TaskTree | null, children: TaskTree[] }`
- [x] Create `app/api/tasks/[id]/tree/route.ts` — `GET` returns `TaskTree`
- [x] Create `src/components/TaskLineage.tsx` — renders ancestor chain at top ("originated from → ... → parent") and children list at bottom ("follow-ups: ..."), each item clickable to navigate to that task
- [x] Wire `TaskLineage` into `TaskDetail.tsx`
- [x] 🧪 Write integration test in `tests/integration/task_tree.test.ts` — verifies tree is built correctly for a 3-level chain
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M5 - Keyboard Shortcuts & Quick Capture

> **Architecture Note:** Keyboard shortcuts are registered globally via a `useKeyboardShortcuts` hook. Shortcuts only fire when no text input is focused. Quick capture is a modal triggered by `c` — minimal friction, just a title input with optional description/due date fields that expand on demand.

#### M5.1 - Quick capture modal
- [x] Create `src/components/QuickCapture.tsx` — modal with title input (autofocused), expandable description + due date fields, submit on Enter
- [x] Wire to `POST /api/tasks` — creates task in inbox, closes modal, refreshes list
- [x] Add "Compose" button in sidebar triggering modal (for mouse users)
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M5.2 - Keyboard shortcuts
- [x] Create `src/hooks/useKeyboardShortcuts.ts` — global keydown listener, fires callbacks when no input focused
- [x] Implement shortcuts: `c` = quick capture, `d` = mark done, `w` = waiting, `r` = reference, `s` = snooze, `f` = follow-up, `j/k` = navigate, `?` = help
- [x] Create `src/components/ShortcutsHelp.tsx` — grouped overlay (Navigation / Create / Status / Schedule / App)
- [x] Wire `useKeyboardShortcuts` into root layout
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M5.3 - Final polish
- [x] Add snooze auto-resurface indicator — small banner "X tasks returned from snooze" when inbox loads and snoozed tasks have become due
- [x] Ensure consistent loading states (skeleton or spinner) on list and detail pane
- [x] Add favicon and page title ("ZeroTask — Inbox (N)")
- [x] Verify full keyboard-only workflow: open app → `c` to create → `j/k` to navigate → `d` to done → works end to end
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M6 - Snoozed View

> **Architecture Note:** A new `snoozed` view shows tasks where `snooze_until > now`, sorted by `snooze_until` ascending (soonest resurface first). The resurface date is displayed prominently as the primary piece of information on each row, with the task title secondary. Requires extending the `TaskService`, API, `useTasks` hook, and Sidebar to support a third view.

#### M6.1 - Snoozed API and service
- [x] Extend `TaskService.list()` to accept `'snoozed'` — returns tasks where `snooze_until > now`, ordered by `snooze_until ASC`
- [x] Update `contracts/task_service.ts` — update `list()` signature to `'inbox' | 'done' | 'snoozed'`
- [x] Update `app/api/tasks/route.ts` — accept `view=snoozed` and pass to service
- [x] 🧪 Add integration tests for `list('snoozed')` in `task_service.test.ts`
- [x] 🧪 Add integration test for `GET /api/tasks?view=snoozed` in `api.test.ts`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M6.2 - Snoozed view UI
- [x] Add `'snoozed'` to `useTasks` hook and `ClientTask` view type
- [x] Add "Snoozed" nav item to `Sidebar.tsx` with count badge
- [x] Create `src/components/SnoozedListItem.tsx` — resurface date displayed prominently (large, coloured by urgency), task title below it
- [x] Wire snoozed view into `Layout.tsx` — selecting Snoozed shows `SnoozedListItem` list sorted by resurface date
- [x] Update page title to reflect snoozed count: `"ZeroTask — Snoozed (N)"`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M7 - Table View

> **Architecture Note:** Replace the card-style `TaskList` / `TaskListItem` with a table layout. Columns: Title (with description snippet below), Tag, Created, Modified. Column headers are clickable to sort ascending/descending. Sort state (column + direction) lives in `Layout.tsx` and is applied client-side to the already-fetched task list. Applies to Inbox, Done, and Snoozed views.

#### M7.1 - Table layout and columns
- [x] Create `src/components/TaskTable.tsx` — table with columns: Title+snippet, Tag, Created, Modified
- [x] Create `src/components/TaskTableRow.tsx` — one row per task: title + description snippet in first col, tag badge, formatted dates
- [x] Replace `TaskList` usage in `Layout.tsx` with `TaskTable`
- [x] Preserve selected row highlight and click-to-select behaviour
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M7.2 - Sortable column headers
- [x] Add sort state to `Layout.tsx`: `sortCol: 'title' | 'tag' | 'createdAt' | 'updatedAt'` and `sortDir: 'asc' | 'desc'`
- [x] Create `src/components/SortableHeader.tsx` — column header with ▲/▼ indicator, toggles direction on click
- [x] Implement client-side sort function applied to task list before rendering
- [x] Default sort: `updatedAt` descending (most recently modified first)
- [x] Clicking an already-active column header toggles direction; clicking a new column resets to descending
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M8 - Collapsible Lineage Tree

> **Architecture Note:** The lineage tree in `TaskDetail` is collapsed by default, showing only a summary line ("↑ 2 ancestors" / "↓ 3 follow-ups"). Clicking the summary expands the full chain. Each section (ancestors, follow-ups) collapses and expands independently, like email thread segments in Gmail.

#### M8.1 - Collapsible ancestors and follow-ups
- [x] Refactor `src/components/TaskLineage.tsx` — ancestors section collapsed by default, shows "↑ N ancestors" summary; follow-ups section collapsed by default, shows "↓ N follow-ups" summary
- [x] Clicking a summary header expands that section; clicking again collapses it
- [x] When expanded, render the full chain/tree exactly as today (clickable items, indentation, ✓ for done)
- [x] Reset collapse state when selected task changes
- [x] Moved to `TaskTreeModal` — popup triggered by ↕ button next to task title in list
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->
