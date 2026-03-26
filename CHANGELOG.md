# Changelog

## [Unreleased]

### Planned (M13 - UI Polish & Visual Design)
- ✅ M13.1: Color system — `indigo-500` primary throughout (buttons, selected rows, active nav badges, sort headers, drag handles, folder goal banner, FolderGraph root node, all modals/popovers); sidebar background `#16151a` with warm purple tint (`Zero`white/`Task`indigo-400 wordmark, `#2a2736` borders, `#211f28` hover, `#2e2b38` active); `gray-*` → `zinc-*` throughout all content-area components for consistent warm undertone; tag chips unified as `violet-100/700` everywhere
- ✅ M13.2: Typography — task titles `font-semibold` in TaskTableRow + NextTable; page heading `text-xl font-semibold tracking-tight` (no longer uppercase small-caps); table column headers retain `uppercase tracking-wide` at `text-xs`
- ✅ M13.3: Depth — 5-level shadow scale documented in globals.css (sm→xl); shadow-sm on New task button; 2px right-edge shadow on sidebar container; dropdowns (MoveFolderPopover, tag autocomplete) normalised to shadow-md; modals remain shadow-xl/2xl
- ✅ M13.4: Polish — `border-l-4 border-l-amber-400` on snooze banner; `border-l-2 border-indigo-400` on active nav items (border-transparent on inactive for stable layout); row transitions bumped to duration-150 in TaskTableRow, NextTable, SnoozedListItem; section spacing/ghost button/wordmark done in M13.1
- ✅ M13.5: Iconography — `lucide-react` installed; Sidebar nav: Inbox/Clock/CheckCircle/Zap/Folder/Tag icons; section labels get tiny icon prefixes; PenLine on New task, FolderPlus on New folder, Pencil/Trash2 on folder CRUD; TaskActions: CheckCircle2/Bell/CornerDownLeft/Folder/CheckCheck; MoveFolderPopover: Inbox/Folder; SnoozedListItem: Clock/Folder; NextTable: Folder; TaskDetail: Clock/Folder; Layout: Bell on banner, LayoutList/GitFork on table/graph toggle
- ✅ M13.6: Empty states — TaskDetailEmpty: ClipboardList icon (40px, strokeWidth 1.25) + "Nothing selected" heading + "Pick a task… or press c" subline with inline kbd; TaskTable: emoji replaced with CheckCircle2 (inbox zero) and Inbox (done/tag) SVG icons at consistent size/stroke
- ✅ M13.7: Mobile — sidebar hidden on mobile (md:hidden/md:flex), hamburger (Menu icon) opens slide-in drawer overlay with backdrop dismiss; back button (ChevronLeft) when task selected; task list fills full screen on mobile (flex-1, no fixed height), hidden when task selected; detail panel fills full screen when task selected; CREATED column hidden on mobile (hidden md:table-cell); row padding py-2.5→py-3 for 44px touch targets

### Added (resizable panels)
- `src/hooks/useDragResize.ts` — generic drag-resize hook returning `[size, onMouseDown]`; clamps to min/max, prevents text selection during drag
- `src/components/Layout.tsx` — sidebar drag handle (col-resize, 160–480 px) and list/detail drag handle (row-resize, 150–700 px); sidebar wraps in flex div driven by `sidebarWidth`
- `src/components/Sidebar.tsx` — switched from fixed `w-52` to `w-full` so it fills the parent resize container

### Added (M12.1 + M12.2)
- `contracts/task.ts` — `NextTask = { task: Task; folder: Folder; depth: number }`
- `contracts/task_service.ts` — `listNext(): NextTask[]`
- `src/services/task_service.ts` — `listNext()`: fetches non-snoozed folder tasks, builds per-folder forests, DFS per branch (stop at first undone, recurse past done), sorted by folder name then depth
- `src/app/api/tasks/next/route.ts` — `GET /api/tasks/next`
- `src/types/client.ts` — `ClientNextTask` type
- `src/components/NextTable.tsx` — table: Title + depth indent (↳) + ↕ thread button, 📁 Folder badge, Tags, Modified; loading skeleton; "✨ All clear" empty state
- `src/components/Sidebar.tsx` — ⚡ Next nav item above Folders
- `src/components/Layout.tsx` — `'next'` view, `nextItems`/`nextLoading` state, `refreshNext()` fetches on view entry and in `refreshAll`, page title `ZeroTask — Next`
- 9 new integration tests for `listNext` in `task_service.test.ts`

### Added (M11.1 + M11.2)
- `@xyflow/react` v12 dependency installed
- `src/hooks/useFolderGraph.ts` — `useMemo`-based hook; builds child map, identifies root tasks, computes Reingold-Tilford subtree widths, assigns top-down positions; returns typed `nodes` + `edges` for React Flow
- `src/components/FolderGraph.tsx` — two custom node types: `rootNode` (blue, 280px, folder name + goal) and `taskNode` (white card, 220px, done tasks greyed + strikethrough + ✓, tag chips); `fitView`, non-draggable, click task node to select; empty state when no tasks
- `src/components/Layout.tsx` — `folderView: 'table' | 'graph'` state; ☰ Table / ⬡ Graph toggle pill in folder header; renders `FolderGraph` or `TaskTable` based on mode; resets to `'table'` when switching folders or leaving folder view

### Added (M10.3)
- `src/components/MoveFolderPopover.tsx` — dropdown with 📥 Inbox + all 📁 folders; calls `POST /api/tasks/:id/move`; closes on outside click or Escape
- `src/components/TaskActions.tsx` — "📁 Move" button opening `MoveFolderPopover`
- `src/components/TaskDetail.tsx` — "Folder" metadata row showing current folder name (or grey "Inbox")
- `src/services/task_service.ts` — `listByFolder` now excludes snoozed tasks (snooze_until > now)
- `src/components/SnoozedListItem.tsx` — shows `📁 FolderName` chip alongside tags in Snoozed view
- `tests/integration/folder_service.test.ts` — test: listByFolder excludes snoozed tasks

### Added (M10.2)
- `src/hooks/useFolders.ts` — fetches `GET /api/folders`, exposes `folders`, `loading`, `refresh`
- `src/components/FolderModal.tsx` — create/edit modal with name + goal fields; autofocus; Escape to close
- `src/hooks/useTasks.ts` — extended to support `view='folder'` calling `GET /api/tasks?folderId=<id>`
- `src/components/Sidebar.tsx` — Folders section with 📁 per folder, count badge, hover-reveal ✏/🗑 buttons; "New folder" button; two-step delete: first click turns row red + shows pulsing "🗑 Delete?" pill, second click confirms; 3 s auto-disarm
- `src/components/Layout.tsx` — folder view state, `useFolders`, parallel `refreshFolderCounts`, `handleFolderSelect/Create/Edit/Delete/Saved`, goal banner above task table, page title `ZeroTask — FolderName (N)`, `deleteConfirmId` passed to Sidebar

### Added (M10.1)
- `contracts/folder.ts` — `FolderRowSchema`, `FolderSchema`, `CreateFolderInputSchema`, `UpdateFolderInputSchema`
- `contracts/folder_service.ts` — `FolderService` interface: `create`, `getById`, `list`, `update`, `delete`
- `src/services/folder_service.ts` — `DrizzleFolderService`; `delete()` moves tasks back to inbox first
- `src/app/api/folders/route.ts` — `GET /api/folders`, `POST /api/folders`
- `src/app/api/folders/[id]/route.ts` — `GET`, `PATCH`, `DELETE /api/folders/:id`
- `src/app/api/tasks/[id]/move/route.ts` — `POST /api/tasks/:id/move`
- `src/db/migrations/0002_slimy_marauders.sql` — adds `folders` table and `folder_id` column to `tasks`
- `tests/integration/folder_service.test.ts` — 14 tests: create, list, update, delete, move, listByFolder, inbox exclusion, follow-up inherits folder
- `tests/integration/api.test.ts` — 12 new tests for folder CRUD and move endpoints

### Changed (M10.1)
- `contracts/task.ts` — added `folder_id`/`folderId` to `TaskRow`/`Task`; added `folderId` to `CreateTaskInput`
- `contracts/task_service.ts` — added `move()`, `listByFolder()`; updated `list('inbox')` doc to note folder exclusion
- `contracts/api.ts` — added `CreateFolderBodySchema`, `UpdateFolderBodySchema`, `MoveTaskBodySchema`
- `src/db/schema.ts` — added `folders` table; added `folder_id` FK column to `tasks`
- `src/types/client.ts` — added `folderId` to `ClientTask`; added `ClientFolder` type
- `src/services/task_service.ts` — `list('inbox')` excludes tasks with `folder_id IS NOT NULL`; `create()` auto-inherits `folder_id` from parent; added `move()`, `listByFolder()`
- `src/app/api/tasks/route.ts` — added `?folderId=<id>` query param calling `listByFolder`

### Added (M9.4)
- `Sidebar.tsx` — "Tags" section lists each tag as `#name` with count badge; clicking navigates to tag view; nav area scrollable
- `Layout.tsx` — `selectedTag` state + `handleTagSelect()`; `tagTasks = useTasks('tag', selectedTag)` hook; `useTags()` hoisted to Layout so sidebar counts refresh after every tag edit; page title `ZeroTask — #tagname (N)` in tag view; list header shows `#tagname`
- `useTasks.ts` — extended view type to include `'tag'`; calls `GET /api/tasks?tag=<name>` when in tag view
- `TaskTable.tsx` — widened `view` prop to accept `'tag'`

### Added (M9.3)
- `src/hooks/useTags.ts` — fetches `GET /api/tags`, exposes `tags`, `loading`, and `refresh()`
- `TaskDetail.tsx` — inline tag editor: existing tags as violet chips with × remove button; text input with autocomplete dropdown filtered from `useTags`; Enter or clicking a suggestion adds tag via `POST /api/tasks/:id/tags`; Backspace on empty input removes last tag; tag list and counts refresh after every add/remove

### Changed (M9.1 + M9.2)
- Replaced hardcoded `waiting`/`reference` tag enum with classical multi-tag system
- `contracts/task.ts` — removed `TaskTagSchema`/`TaskTag`; `Task.tag` → `Task.tags: string[]`; added `TagSchema`
- `contracts/task_service.ts` — removed `tag()`; added `addTag`, `removeTag`, `listTags`, `listByTag`
- `contracts/api.ts` — replaced `TagTaskBodySchema` with `AddTagBodySchema` + `RemoveTagBodySchema`
- `src/db/schema.ts` — dropped `tag` column from `tasks`; added `tags` and `task_tags` tables; migration `0001_sad_thundra.sql`
- `src/services/task_service.ts` — full multi-tag implementation; all queries join tags; `delete()` cleans `task_tags`
- Removed `app/api/tasks/[id]/tag/route.ts`; added `app/api/tasks/[id]/tags/route.ts` (POST/DELETE) and `app/api/tags/route.ts` (GET)
- `GET /api/tasks` now accepts `?tag=<name>` to filter across all statuses
- UI: removed Waiting and Reference action buttons; removed `w` and `r` keyboard shortcuts
- UI: all tag displays updated to render `tags: string[]` as violet chips (TaskTableRow, SnoozedListItem, TaskDetail, TaskListItem)
- `SortableHeader`: removed `tag` from `SortCol` type; Tags column is now non-sortable
- `CONTRACTS.md` — fully synced to reflect M9 implementation

### Added
- M8.1: `src/components/TaskTreeModal.tsx` — thread popup showing ancestor chain, current task highlighted, follow-ups tree; all items clickable to navigate
- M8.1: `TaskTableRow.tsx` — ↕ pill button next to task title opens thread modal
- M8.1: `TaskLineage.tsx` — collapsible tree (kept for reference, removed from TaskDetail)

### Fixed
- M8.1: thread button now uses `bg-gray-100 text-gray-500` (was invisible at `text-gray-300` on white)
- M7.2: `src/components/SortableHeader.tsx` — clickable column headers with ▲/▼ sort indicators
- M7.2: `Layout.tsx` — sortCol/sortDir state, handleSort(), sortedTasks() client-side sort
- M7.2: date format: time-only for today, "Yesterday HH:MM", "Mar 15" for this year
- M7.1: `src/components/TaskTable.tsx` — table layout with sticky header, loading skeleton, empty state
- M7.1: `src/components/TaskTableRow.tsx` — row with title+snippet, tag badge, relative date columns
- M6.2: `src/components/SnoozedListItem.tsx` — resurface date prominent, colour-coded by urgency
- M6.2: `Sidebar.tsx` — 🕐 Snoozed nav item with count badge
- M6.2: `Layout.tsx` — snoozed view wired, `refreshAll()` helper, dynamic page title for snoozed
- M6.1: `TaskService.list('snoozed')` — tasks where snooze_until > now, sorted by snooze_until ASC
- M6.1: `GET /api/tasks?view=snoozed` — API route extended to support snoozed view
- M6.1: 3 new integration tests for snoozed list (service + API)
- `SPEC.md` — added M6 (Snoozed View), M7 (Table View), M8 (Collapsible Lineage Tree) to execution plan

### Added
- M5.3: dynamic page title — "ZeroTask — Inbox (N)" updates on every refresh
- M5.3: emoji favicon (✓ SVG) via layout.tsx metadata
- M5.3: snooze resurface banner — amber dismissible banner when tasks return from snooze
- M5.3: subtle ↻ refresh spinner in list panel header
- M5.2: `src/hooks/useKeyboardShortcuts.ts`

### Fixed
- M5.3: resurface banner no longer reappears after every action (was resetting dismissed state on each inbox refresh) — global shortcut hook, ignores inputs/textareas
- M5.2: `src/components/ShortcutsHelp.tsx` — grouped help overlay (Navigation/Create/Status/Schedule/App)
- M5.2: shortcuts: `c` capture, `d` done, `w` waiting, `r` reference, `s` snooze, `f` follow-up, `j/k` navigate, `?` help
- M5.1: `src/components/QuickCapture.tsx` — quick task capture modal with expandable fields
- M5.1: `Sidebar.tsx` — blue ✏ New task compose button
- M4.2: `app/api/tasks/[id]/tree/route.ts` — GET endpoint returning full TaskTree
- M4.2: `src/components/TaskLineage.tsx` — ancestor chain + follow-ups list, each clickable
- M4.2: `src/types/client.ts` — added `ClientTaskTree` recursive type
- M4.2: `tests/integration/task_tree.test.ts` — 5 tree integration tests
- M4.1: `src/components/FollowUpModal.tsx` — modal for creating follow-up tasks linked to a parent
- M4.1: `TaskActions.tsx` — added ↩ Follow-up button
- M3.2: `src/components/TaskActions.tsx` — Done/Waiting/Reference/Snooze action toolbar
- M3.2: `src/components/SnoozePopover.tsx` — snooze popover with quick options and custom date picker
- M3.1: `src/components/TaskDetail.tsx` — editable title/description (auto-save on blur), date picker, tag badge, snooze indicator, parent origin link, created date, save state indicator
- M2.2: `src/components/TaskList.tsx` — task list with loading skeleton, empty state, error state
- M2.2: `src/components/TaskListItem.tsx` — title, description snippet, waiting/reference badges, due date, overdue highlight
- M2.1: `src/types/client.ts` — `ClientTask` type (dates as ISO strings matching JSON API)
- M2.1: `src/hooks/useTasks.ts` — fetch hook for inbox/done task lists
- M2.1: `src/components/Sidebar.tsx` — dark sidebar with Inbox/Done nav and live count badges
- M2.1: `src/components/Layout.tsx` — sidebar + stacked right panel (task list top, detail bottom)
- M2.1: `src/app/page.tsx` — replaced default Next.js page with Layout
- M2.1: `src/app/layout.tsx` — updated title to ZeroTask, consistent light theme
- `make docs-check` — shows ✅/⚠️ status of cornerstone docs (SPEC, PROGRESS, CONTRACTS, AGENTS)
- `make check` now includes `docs-check` in the full gate validation

### Changed
- `AGENTS.md` — added mandatory doc-update table and `make docs-check` guidance
- `Makefile` — added `docs-check` target; removed pre-commit hook machinery
- `PROGRESS.md` — M1 moved to Completed, Current updated to M2; added Zod v4 note and api-helpers note
- `CONTRACTS.md` — corrected Zod version from v3 to v4; added `api-helpers.ts` response contract
- `AGENTS.md` — fixed setup commands (Makefile at workspace root); added `src/lib/` to project structure

### Added
- M1.3: `src/lib/api-helpers.ts` — shared `ok()`, `badRequest()`, `notFound()`, `serverError()` response helpers
- M1.3: `app/api/tasks/route.ts` — `GET /api/tasks?view=` and `POST /api/tasks`
- M1.3: `app/api/tasks/[id]/route.ts` — `GET`, `PATCH`, `DELETE` by ID
- M1.3: `app/api/tasks/[id]/done/route.ts` — `POST` mark done
- M1.3: `app/api/tasks/[id]/tag/route.ts` — `POST` set/clear tag
- M1.3: `app/api/tasks/[id]/snooze/route.ts` — `POST` snooze until date
- M1.3: `app/api/tasks/[id]/followup/route.ts` — `POST` create follow-up linked to parent
- M1.3: `tests/integration/api.test.ts` — 19 API route tests (happy paths + validation errors)
- M1.2: `src/services/task_service.ts` — `DrizzleTaskService` implementing all 9 TaskService methods, factory + singleton exports
- M1.2: `tests/integration/task_service.test.ts` — 27 tests covering every method (create, getById, list, update, markDone, tag, snooze, delete, getTree)
- M1.1: `contracts/task.ts` — extended with `TaskSchema`, `CreateTaskInputSchema`, `UpdateTaskInputSchema`, `TaskTree`
- M1.1: `contracts/task_service.ts` — `TaskService` interface (9 methods)
- M1.1: `contracts/api.ts` — `ApiResponse<T>`, `ApiError`, request body schemas
- M1.1: `tests/integration/task_service.test.ts` — 27 todo stubs, one per TaskService method
- `AGENTS.md` — agent onboarding guide: project overview, setup, workflow rules, structure, pointer to SPEC/CONTRACTS/PROGRESS

### Added
- M0.2: `contracts/task.ts` — `TaskRowSchema` Zod contract for raw DB rows
- M0.2: `src/db/schema.ts` — Drizzle `tasks` table definition
- M0.2: `drizzle.config.ts` — Drizzle Kit config
- M0.2: `src/db/migrations/` — generated SQL migration for `tasks` table
- M0.2: `src/db/migrate.ts` — `runMigrations()` wired into DB client on first boot
- M0.2: `src/db/client.ts` — upgraded to return Drizzle ORM instance, auto-migrates on startup
- M0.2: `tests/integration/db.test.ts` — 4 integration tests: DB creation, table existence, insert/retrieve, schema validation
- `Makefile` — `make test`, `make typecheck`, `make check`, `make dev`, `make build`, `make lint`, `make test-watch`
- `tests/integration/sanity.test.ts` — placeholder tests to verify Vitest setup works
- Dev server now runs on port 8000
- M0.1: Next.js 14 app scaffolded in `zerotask/` with TypeScript strict mode, Tailwind, Drizzle ORM, better-sqlite3, Zod, Vitest
- `zerotask/src/db/client.ts` — singleton SQLite connection with WAL mode and foreign keys
- `zerotask/vitest.config.ts` — Vitest configured for node environment, serial execution, path alias

### Added
- `SPEC.md` — full project specification for ZeroTask (Inbox Zero to-do app)
- `CONTRACTS.md` — boundary contracts: Zod schemas and TypeScript interfaces for Task, TaskService, and API layer
- `PROGRESS.md` — project progress tracker, starting at M0
- `.gitignore` — ignores node_modules, .next, SQLite DB files, .pi workspace
