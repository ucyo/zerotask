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
| M9 | Tag System Overhaul | Replace hardcoded waiting/reference tags with a classical multi-tag system |
| M10 | Folders | Flat folders with a goal string; tasks move from inbox into folders |
| M11 | Folder Graph View | Git-branch-style graph view of tasks within a folder, toggleable with table view |
| M12 | Next View | Cross-folder view showing the next undone task per branch across all folders |
| M13 | UI Polish & Visual Design | Comprehensive visual overhaul based on Refactoring UI principles: color system, typography hierarchy, depth/shadows, iconography, empty states, mobile layout |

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

---

### M9 - Tag System Overhaul

> **Architecture Note:** Replace the hardcoded `waiting | reference` two-value enum with a classical multi-tag system. Tasks can have zero or more user-defined string tags stored in a separate `tags` table with a `task_tags` join table. The `waiting` tag and its UI action are removed entirely. The `reference` tag loses its auto-done behaviour and becomes an ordinary user-defined tag — no special meaning, no automatic status change. Tags appear in the sidebar as clickable nav items with count badges. Clicking a tag shows all tasks bearing that tag, across all statuses.

#### M9.1 - Multi-tag data layer (DB, service, API)
- [x] 🔒 Update `contracts/task.ts` — remove `TaskTagSchema` and `TaskTag`; replace `tag` field with `tags: string[]` on both `TaskRow` and `Task`; add `TagSchema` (`{ name: string; count: number }`)
- [x] 🔒 Update `contracts/task_service.ts` — remove `tag()` method; update `markDone()` doc (no waiting tag to clear); add `addTag(id: string, name: string): Task`, `removeTag(id: string, name: string): Task`, `listTags(): { name: string; count: number }[]`, `listByTag(name: string): Task[]`
- [x] 🔒 Update `contracts/api.ts` — replace `TagTaskBodySchema` with `AddTagBodySchema` (`{ name: z.string().min(1).max(100) }`); add `RemoveTagBodySchema` (`{ name: z.string().min(1) }`); add `TagSchema` (`{ name: string; count: number }`)
- [x] Update `src/db/schema.ts` — remove `tag` column from `tasks` table; add `tags` table (`id` uuid PK, `name` text unique); add `task_tags` table (`taskId` uuid, `tagId` uuid, composite PK)
- [x] Run `drizzle-kit generate` to produce new migration
- [x] Update `src/services/task_service.ts` — implement `addTag`, `removeTag`, `listTags`, `listByTag`; remove `tag()` method; update `markDone()` (remove waiting-tag clearing); update all `getById` / `list` queries to join `task_tags` + `tags` and return `tags: string[]`
- [x] Remove `app/api/tasks/[id]/tag/route.ts`
- [x] Create `app/api/tasks/[id]/tags/route.ts` — `POST` adds a tag (body: `AddTagBody`), `DELETE` removes a tag (body: `RemoveTagBody`); both return updated `Task`
- [x] Create `app/api/tags/route.ts` — `GET /api/tags` returns `{ name: string; count: number }[]`
- [x] Update `app/api/tasks/route.ts` — accept `tag=<name>` query param as an alternative to `view`; calls `listByTag` and returns matching tasks
- [x] 🧪 Update `tests/integration/task_service.test.ts` — remove `tag()` / waiting / reference tests; add tests for `addTag`, `removeTag`, `listTags`, `listByTag`, and that `markDone` no longer references waiting tag
- [x] 🧪 Update `tests/integration/api.test.ts` — remove old tag-endpoint tests; add tests for `POST /api/tasks/:id/tags`, `DELETE /api/tasks/:id/tags`, `GET /api/tags`, and `GET /api/tasks?tag=<name>`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M9.2 - Remove waiting/reference actions from UI
- [x] Remove "Waiting" button from `src/components/TaskActions.tsx`
- [x] Remove "Reference" button from `src/components/TaskActions.tsx`
- [x] Remove `w` keyboard shortcut from `src/hooks/useKeyboardShortcuts.ts`
- [x] Remove `r` keyboard shortcut from `src/hooks/useKeyboardShortcuts.ts`
- [x] Update `src/components/ShortcutsHelp.tsx` — remove waiting and reference entries from the shortcut overlay
- [x] Update `src/components/TaskTableRow.tsx` — replace single `tag` badge with a row of tag chips rendering `task.tags: string[]`
- [x] Update `src/components/SnoozedListItem.tsx` — replace single tag badge with tag chips if tags are displayed
- [x] Update sort state in `Layout.tsx` — remove `'tag'` from `sortCol` options (no longer a single sortable column); default sort remains `updatedAt` descending
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M9.3 - Tag input in task detail pane
- [x] Create `src/hooks/useTags.ts` — fetches `GET /api/tags`, exposes `tags: { name: string; count: number }[]` and `refresh()`
- [x] Update `src/components/TaskDetail.tsx` — replace tag badge with inline tag editor: existing tags shown as chips with × remove button; text input below chips; typing filters autocomplete dropdown from `useTags`; pressing Enter or clicking a suggestion adds the tag via `POST /api/tasks/:id/tags`; clicking × removes via `DELETE /api/tasks/:id/tags`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M9.4 - Sidebar tag navigation
- [x] Update `src/components/Sidebar.tsx` — add "Tags" section below Snoozed listing each tag name with count badge; clicking a tag navigates to tag view
- [x] Add `'tag'` view type and `selectedTag: string | null` state to `Layout.tsx`
- [x] Update `src/hooks/useTasks.ts` — support tag view by calling `GET /api/tasks?tag=<name>` when view is `'tag'`
- [x] Wire tag view into `Layout.tsx` — selecting a tag from the sidebar shows all tasks with that tag in the table; task detail pane works as normal
- [x] Update page title for tag view: `"ZeroTask — #tagname (N)"`
- [x] Refresh tag list in sidebar after any tag add/remove action so counts stay current
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M10 - Folders

> **Architecture Note:** Folders are flat (no nesting). A task belongs to exactly one folder, or to no folder (inbox). Moving a task to a folder removes it from the inbox — `list('inbox')` must exclude tasks with a `folder_id`. Each folder has a required `goal` string (a plain-text description of the project/purpose) displayed above the task table when the folder is active. Follow-up tasks inherit the `folder_id` of their parent automatically. Folders are managed (create, rename, delete) directly from the sidebar.

#### M10.1 - Folder data layer (DB, service, API)
- [x] 🔒 Define `FolderSchema`, `FolderRowSchema`, `CreateFolderInputSchema`, `UpdateFolderInputSchema` in `contracts/folder.ts`
- [x] 🔒 Define `FolderService` interface in `contracts/folder_service.ts` — methods: `create`, `getById`, `list`, `update`, `delete`
- [x] 🔒 Update `contracts/task.ts` — add `folderId: string | null` to `Task` and `folder_id` to `TaskRow`
- [x] 🔒 Update `contracts/task_service.ts` — add `move(id: string, folderId: string | null): Task`; update `list('inbox')` doc to note it excludes tasks with a `folder_id`; add `listByFolder(folderId: string): Task[]`
- [x] Update `src/db/schema.ts` — add `folders` table (`id` uuid PK, `name` text, `goal` text, `created_at`, `updated_at`); add `folder_id` nullable uuid FK column to `tasks` table
- [x] Run `drizzle-kit generate` to produce new migration
- [x] Create `src/services/folder_service.ts` implementing `FolderService`
- [x] Update `src/services/task_service.ts` — implement `move` and `listByFolder`; update `list('inbox')` to exclude tasks where `folder_id IS NOT NULL`; inherit `folder_id` from parent in follow-up creation (`POST /api/tasks/:id/followup`)
- [x] Create `app/api/folders/route.ts` — `GET /api/folders` returns all folders; `POST /api/folders` creates a folder
- [x] Create `app/api/folders/[id]/route.ts` — `GET`, `PATCH`, `DELETE` by folder ID
- [x] Create `app/api/tasks/[id]/move/route.ts` — `POST` with `{ folderId: string | null }` moves task to folder or back to inbox
- [x] 🔒 Update `contracts/api.ts` — add `CreateFolderBodySchema`, `UpdateFolderBodySchema`, `MoveTaskBodySchema`
- [x] 🧪 Add integration tests in `tests/integration/folder_service.test.ts` — test `create`, `list`, `update`, `delete`, `move`, `listByFolder`, inbox exclusion, follow-up inherits folder
- [x] 🧪 Add integration tests in `tests/integration/api.test.ts` — test folder CRUD endpoints and `POST /api/tasks/:id/move`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M10.2 - Folder sidebar and navigation
- [x] Update `src/components/Sidebar.tsx` — add "Folders" section listing each folder by name with task count badge; edit (✏) and delete (🗑) icon buttons next to each folder name; "New Folder" button below the Compose button
- [x] Create `src/components/FolderModal.tsx` — modal with `name` (required) and `goal` (required) fields; used for both create and edit
- [x] Wire "New Folder" to open `FolderModal` in create mode; on confirm calls `POST /api/folders` and refreshes sidebar
- [x] Wire ✏ button to open `FolderModal` in edit mode pre-filled; on confirm calls `PATCH /api/folders/:id`
- [x] Wire 🗑 button to two-step confirmation: first click arms (row turns red, pulsing "🗑 Delete?" pill); second click confirms `DELETE /api/folders/:id`; 3 s auto-disarm
- [x] Create `src/hooks/useFolders.ts` — fetches `GET /api/folders`, exposes `folders`, `loading`, `refresh`
- [x] Add `'folder'` view type and `selectedFolderId: string | null` state to `Layout.tsx`
- [x] Wire folder click in sidebar to set `selectedFolderId` and switch to folder view — fetches tasks via `GET /api/tasks?folderId=<id>`
- [x] Update `app/api/tasks/route.ts` — accept `folderId=<id>` query param; calls `listByFolder`
- [x] Show folder `goal` as a styled description banner above the task table when a folder is active
- [x] Update page title for folder view: `"ZeroTask — FolderName (N)"`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M10.3 - Move task action
- [x] Add "Move to Folder" action button to `src/components/TaskActions.tsx`
- [x] Create `src/components/MoveFolderPopover.tsx` — dropdown listing all folders plus "Inbox" option; selecting one calls `POST /api/tasks/:id/move` then refreshes list and clears selection
- [x] Show current folder name (or "Inbox") in task detail pane as a small label
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M11 - Folder Graph View

> **Architecture Note:** The graph view is available only when a folder is active. A toggle button in the folder view header switches between Table (existing) and Graph. The graph renders as an SVG using `@xyflow/react` (React Flow). The root node represents the folder goal — larger, styled distinctly. Every task in the folder is a node. Tasks with no parent (or whose parent is outside the folder) connect directly to the root. Follow-up chains form branches. Done tasks are visually muted (greyed, ✓). Clicking any task node selects it and opens the detail pane, identical to clicking a table row.

#### M11.1 - Graph data model and layout
- [x] Install `@xyflow/react` dependency
- [x] Create `src/hooks/useFolderGraph.ts` — takes `tasks: Task[]` and `folder: Folder`; computes React Flow `nodes` and `edges`; root node = folder goal; tasks with no parent or parent outside folder connect to root; follow-up chains form branches; returns `{ nodes, edges }`
- [x] Create `src/components/FolderGraph.tsx` — renders `<ReactFlow>` with computed nodes/edges; done tasks visually muted; root node styled larger; clicking a task node calls `onSelect(task)`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M11.2 - Graph view toggle and integration
- [x] Add view toggle state `folderView: 'table' | 'graph'` to `Layout.tsx`
- [x] Render a toggle button (Table / Graph) in the folder view header — visible only when a folder is active
- [x] Wire `FolderGraph` into `Layout.tsx` — when `folderView === 'graph'` render `FolderGraph` instead of `TaskTable`; selected task and detail pane behaviour unchanged
- [x] Reset `folderView` to `'table'` when switching to a different folder or leaving folder view
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M12 - Next View

> **Architecture Note:** The Next view shows exactly one task per branch across all folders — the shallowest undone task in each connected chain. Algorithm: for each folder, build the task forest from `parent_id` relationships; treat tasks with no parent (or parent outside the folder) as branch roots; walk each branch depth-first to find the first undone task. Standalone undone tasks (no parent, no children) are their own branch and always appear. The view excludes inbox tasks (no `folder_id`). Implemented server-side for correctness and efficiency.

#### M12.1 - Next view service and API
- [x] 🔒 Define `NextTask` type in `contracts/task.ts` — `{ task: Task; folder: Folder; depth: number }` where `depth` is distance from branch root
- [x] 🔒 Add `listNext(): NextTask[]` to `TaskService` interface in `contracts/task_service.ts`
- [x] Implement `listNext()` in `src/services/task_service.ts` — fetches all folder tasks, builds per-folder forests, walks branches to find shallowest undone task per branch; returns list ordered by folder name then depth
- [x] Create `app/api/tasks/next/route.ts` — `GET /api/tasks/next` returns `NextTask[]`
- [x] 🧪 Add integration tests in `tests/integration/task_service.test.ts` — verify `listNext` returns correct tasks for multi-branch folder, standalone tasks, ignores inbox tasks, ignores fully-done branches
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M12.2 - Next view UI
- [x] Add "Next" nav item to `src/components/Sidebar.tsx` — above the Folders section; no count badge needed
- [x] Add `'next'` view type to `Layout.tsx`; fetch from `GET /api/tasks/next`
- [x] Create `src/components/NextTable.tsx` — table with columns: Title+snippet, Folder, Tags, Modified; folder name shown as a badge in the Folder column
- [x] Wire task selection in `NextTable` to open task detail pane as normal
- [x] Update page title for next view: `"ZeroTask — Next"`
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

---

### M13 - UI Polish & Visual Design

> **Architecture Note:** Pure frontend changes — no API, service, or contract modifications. All changes are in `src/components/`, `src/app/globals.css`, and Tailwind class usage. The goal is to apply Refactoring UI principles throughout: establish a deliberate color system, create clear visual hierarchy, add depth via shadows, replace emoji with SVG icons, design proper empty states, and make the layout responsive on mobile. Sub-milestones are ordered from foundational (color tokens) to surface (polish) to structural (mobile layout).

#### M13.1 - Color system & design tokens
- [x] Choose and apply a distinctive primary color to replace the generic `blue-500` — recommended: indigo `#6366f1` (hsl 239°, 84%, 67%) for a warmer feel, or teal `#0d9488` (hsl 173°, 80%, 32%) for a cooler feel; update all uses of `blue-500`/`blue-600` throughout components
- [x] Give the sidebar background a subtle tint to distinguish it from generic dark grey — recommended warm: `#16151a` (hsl 270°, 7%, 9%) or cool: `#0f172a` (slate-900); currently pure `gray-900` with no character
- [x] Establish a consistent grey temperature: either warm (add a hint of orange/yellow saturation) or cool (add blue saturation) across all grey text and background tokens — greys must share the same hue throughout, not mix warm and cool arbitrarily
- [x] Unify tag chip colors — all user-defined tags use one consistent chip style (e.g. violet-100 bg / violet-700 text throughout); reserve visually distinct chip colors only for system-level states if any exist; remove the current inconsistency where some tags appear indigo and others violet for no semantic reason
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.2 - Typography & visual hierarchy
- [ ] Raise task title font-weight to `font-semibold` (600) in `TaskTableRow.tsx` — creates a clear title vs. description-snippet distinction; currently both render at weight 400 making rows hard to scan
- [ ] Raise page section headings ("INBOX", "SNOOZED", "DONE", etc.) from 14px to 18–20px (`text-lg` or `text-xl`) in `Layout.tsx` — currently the heading is the same size as a table column header
- [ ] Add `tracking-wide` (letter-spacing) to page section headings and the "INBOX"-style labels — complements the uppercase/small-caps treatment and makes them feel deliberate rather than accidental
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.3 - Depth & elevation system
- [ ] Define a 5-level shadow scale in `globals.css` as CSS custom properties: `--shadow-1` through `--shadow-5` — from a tiny 1px button shadow to a large modal shadow; document what each level is for (1=buttons, 2=hover/active rows, 3=dropdowns/popovers, 4=panels, 5=modals)
- [ ] Apply `--shadow-1` to the "New task" primary button — it currently has zero elevation and feels unclickable
- [ ] Apply a subtle right-edge shadow or border to the sidebar to visually separate it from the content area — currently the division relies entirely on background color with no depth cue
- [ ] Apply `--shadow-3` to all popover and dropdown components (`SnoozePopover.tsx`, `MoveFolderPopover.tsx`, tag autocomplete dropdown in `TaskDetail.tsx`) — they currently have no elevation and blend into the page
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.4 - Layout, spacing & component polish
- [ ] Add `8px` extra top-margin (or a faint 1px separator line) above "FOLDERS" and "TAGS" section labels in `Sidebar.tsx` — currently the spacing between the nav items above and the section label below is ambiguous; the label should clearly belong to what follows it
- [ ] Style "New folder" button as a secondary/ghost action in `Sidebar.tsx` — transparent background, subtle border (`border border-white/15`), white text — so it no longer visually competes with the solid primary "New task" button
- [ ] Add a `4px` left accent border in amber/orange to the snooze resurface notification banner in `Layout.tsx` — `border-l-4 border-amber-600`; makes the notification feel intentional rather than just a colored box
- [ ] Add a `3px` left accent border in the primary color to the active nav item in `Sidebar.tsx` — use a transparent `3px` border on inactive items to prevent layout shift; currently active state uses only a slightly lighter background with no directional cue
- [ ] Split the "ZeroTask" wordmark into two colors in `Sidebar.tsx` — "Zero" in white, "Task" in the primary color — simple brand identity that requires one line of CSS
- [ ] Add `transition-colors duration-150` to all task table rows in `TaskTableRow.tsx` — hover and selection state currently snaps with no animation, making interactions feel abrupt
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.5 - Iconography
- [ ] Install a consistent SVG icon library — recommended: `lucide-react` (already commonly used with Tailwind; tree-shakeable; consistent 24px / 1.5px stroke weight)
- [ ] Replace all emoji icons in `Sidebar.tsx` navigation with Lucide SVG icons — Inbox → `Inbox`, Snoozed → `Clock`, Done → `CheckCircle`, Next → `Zap`, Folders section → `Folder`, Tags section → `Tag`
- [ ] Replace the ✏️ emoji in the "New task" button with a Lucide `PenLine` icon
- [ ] Replace the 📁 emoji in the "New folder" button with a Lucide `FolderPlus` icon
- [ ] Replace the action button emojis in `TaskActions.tsx` (Done, Snooze, Move, Follow-up) with matching Lucide icons
- [ ] Replace the folder 📁, pencil ✏, trash 🗑 emoji used inline in folder rows in `Sidebar.tsx` with Lucide `Folder`, `Pencil`, `Trash2` icons — ensures consistent sizing and color control
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.6 - Empty states
- [ ] Redesign the right detail panel empty state in `Layout.tsx` / `TaskDetail.tsx` — replace the two lines of near-invisible grey text ("No task selected / Click a task to view details") with: a centered Lucide icon (e.g. `ClipboardList`) at 48px in a muted color, a slightly larger heading ("Nothing selected"), a softer subline ("Pick a task from the list, or press `c` to create one"), all at a visible but non-competing grey
- [ ] Verify the existing inbox empty state ("Inbox zero 🎉" in `TaskTable.tsx`) is styled consistently with the new empty state language and icon approach — update if it looks out of place after M13.1–M13.5 changes
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->

#### M13.7 - Mobile responsive layout
- [ ] Add a hamburger/menu button to the top of the main content area visible only on viewports below `md` (768px) — clicking it toggles the sidebar open/closed as an overlay or slide-in drawer
- [ ] Hide the sidebar by default on mobile (`hidden md:flex` on the sidebar container) — on mobile, the sidebar must not share horizontal space with the task list
- [ ] Make the task list full-width on mobile — on `md:` and above, restore the three-panel layout; below `md:`, the task list occupies the full viewport width
- [ ] Implement mobile navigation between list and detail: tapping a task row on mobile navigates to a full-screen detail view; a back button/chevron returns to the list — the detail panel must not attempt to coexist with the list on narrow screens
- [ ] Ensure the sidebar can be dismissed on mobile by tapping the overlay backdrop or pressing Escape
- [ ] Verify tag chips, action buttons, and form inputs all have touch targets of at least 44px height on mobile
<!-- ⛔ STOP: Complete this sub-milestone, run three-gate validation, then wait for user review before continuing -->
