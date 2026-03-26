# Progress

## Completed: M0 - Project Setup

- [x] M0.1: completed - Next.js 14 scaffolded, all deps installed, folder structure created, DB client singleton
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (no tests yet)
- [x] M0.2: completed - Drizzle schema, migrations generated, DB client upgraded, integration tests
  - Gates: ✅ static | ✅ contract (TaskRowSchema validates) | ✅ integration (6/6 pass)

## Completed: M1 - Database & Core API

- [x] M1.1: completed - TaskService interface, full Task/Input schemas, API body schemas, 27 test stubs
  - Gates: ✅ static | ✅ contract | ✅ integration (6 pass, 27 todo)
- [x] M1.2: completed - DrizzleTaskService implementation, all 27 stubs replaced with passing tests
  - Gates: ✅ static | ✅ contract | ✅ integration (33/33 pass)
- [x] M1.3: completed - all 7 API route handlers, 19 API integration tests
  - Gates: ✅ static | ✅ contract | ✅ integration (52/52 pass)
  - Deviation: `NextRequest` → `Request` in handlers (no Next.js-specific features used)

## Completed: M2 - App Shell & Task List

- [x] M2.1: completed - three-panel layout, dark sidebar, useTasks hook, inbox/done counts
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (52/52 pass)
- [x] M2.2: completed - TaskList + TaskListItem with badges, snippets, due dates, overdue, empty state
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (52/52 pass)

## Completed: M3 - Task Detail & Actions

- [x] M3.1: completed - TaskDetail with editable fields, auto-save, due date, snooze info, parent link
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (52/52 pass)
- [x] M3.2: completed - TaskActions toolbar (Done, Waiting, Reference, Snooze), SnoozePopover with quick picks
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (52/52 pass)

## Completed: M4 - Follow-up Tasks & Lineage

- [x] M4.1: completed - FollowUpModal, ↩ Follow-up button in action bar, parent stays selected after creation
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (52/52 pass)
- [x] M4.2: completed - tree API route, ClientTaskTree type, TaskLineage component, 5 tree integration tests
  - Gates: ✅ static | ✅ contract | ✅ integration (57/57 pass)

## Completed: M5 - Keyboard Shortcuts & Quick Capture

- [x] M5.1: completed - QuickCapture modal, blue Compose button in sidebar, Enter to submit, expandable fields
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (57/57 pass)
- [x] M5.2: completed - useKeyboardShortcuts hook, all 8 shortcuts wired, grouped ShortcutsHelp overlay
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (57/57 pass)
  - Shortcuts: c=capture, d=done, w=waiting, r=reference, s=snooze, f=follow-up, j/k=navigate, ?=help
- [x] M5.3: completed - dynamic page title, emoji favicon, resurface banner, bug fix
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (57/57 pass)

## Completed: M6 - Snoozed View ✅

- [x] M6.1: completed - list('snoozed') in service+API, sorted by snooze_until ASC, 3 new tests
  - Gates: ✅ static | ✅ contract | ✅ integration (60/60 pass)
- [x] M6.2: completed - SnoozedListItem with colour-coded urgency, 🕐 Snoozed nav, refreshAll helper
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (60/60 pass)

## Completed: M7 - Table View ✅

## Completed: M8 - Collapsible Lineage Tree ✅

- [x] M8.1: completed - TaskTreeModal popup with ↕ button in task row, ancestor chain + current task + follow-ups
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (60/60 pass)
  - Deviation: moved from inline list expansion to modal popup per user request

- [x] M7.1: completed - TaskTable + TaskTableRow, sticky header, relative dates, replaces TaskList
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (60/60 pass)
- [x] M7.2: completed - SortableHeader, sortCol/sortDir state, client-side sort, refined date format
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (60/60 pass)
  - Date format: time only for today, "Yesterday HH:MM", "Mar 15" for this year, "15 Mar 25" older

## Completed: M9 - Tag System Overhaul ✅

## Current: M13 - UI Polish & Visual Design

**All milestones M0–M12 complete ✅**

- [x] M9.1: completed — multi-tag DB schema (tags + task_tags tables), service methods (addTag/removeTag/listTags/listByTag), new API routes, 78/78 tests pass
  - Gates: ✅ static | ✅ contract | ✅ integration (78/78 pass)
  - Deviation: M9.2 UI cleanup rolled into M9.1 since ClientTask type change forced component updates
- [x] M9.2: completed — removed Waiting/Reference buttons, w/r shortcuts, updated all components to use `tags: string[]` chips
- [x] M9.3: completed — `useTags` hook, inline tag editor in TaskDetail with chips, × remove, autocomplete dropdown, Enter to add, Backspace to remove last
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (78/78 pass)
- [x] M9.4: completed — sidebar Tags section with count badges, tag view in Layout, useTasks extended for tag, page title + header updated, refreshTags in refreshAll
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (78/78 pass)

- [x] M10.1: completed — folders table + folder_id on tasks (migration), FolderService, folder CRUD API, move API, listByFolder, inbox excludes folder tasks, follow-up inherits folderId
  - Gates: ✅ static | ✅ contract | ✅ integration (106/106 pass)
- [x] M10.2: completed — useFolders hook, FolderModal (create/edit), Sidebar Folders section with count badges + two-step delete (pulsing red pill), folder view in Layout, goal banner, page title
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (106/106 pass)
  - Deviation: delete uses 🗑 icon (not ✕) + pulsing red "🗑 Delete?" pill on first click for clarity
- [x] M10.3: completed — MoveFolderPopover (📥 Inbox + 📁 folders), "📁 Move" button in TaskActions, Folder metadata row in TaskDetail, listByFolder excludes snoozed tasks, folder badge in SnoozedListItem
  - Gates: ✅ static | ✅ contract | ✅ integration (107/107 pass)
  - Deviation: folder badge shown in Snoozed view only (not in table views); SnoozedListItem shows 📁 FolderName chip alongside tags

## Completed: M11 - Folder Graph View ✅

- [x] M11.1: completed — useFolderGraph hook (Reingold-Tilford layout), FolderGraph component with rootNode + taskNode custom types, done tasks muted, click to select
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (107/107 pass)
- [x] M11.2: completed — folderView state, ☰ Table / ⬡ Graph toggle in folder header, FolderGraph wired into Layout, resets on folder/view change
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (107/107 pass)

## Completed: M12 - Next View ✅

- [x] M12.1: completed — NextTask contract, listNext() service (DFS per branch, snoozed excluded, sorted by folder+depth), GET /api/tasks/next, 9 integration tests
  - Gates: ✅ static | ✅ contract | ✅ integration (116/116 pass)
- [x] M12.2: completed — ⚡ Next sidebar nav, NextTable (Title/depth/Folder/Tags/Modified), Layout 'next' view with refreshNext(), page title
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)

---

## Planned: M13 - UI Polish & Visual Design

- [x] M13.1: Color system & design tokens — indigo-500 primary, warm dark sidebar (#16151a), zinc grey scale, violet tag chips consistent
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.2: Typography & visual hierarchy — task title font-semibold, page heading text-xl tracking-tight, column headers keep tracking-wide uppercase
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.3: Depth & elevation system — shadow scale documented in globals.css; shadow-sm on New task button; right-edge sidebar shadow; dropdowns normalised to shadow-md
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.4: Layout, spacing & component polish — section spacing pt-4 (M13.1), ghost New folder button (M13.1), amber border-l-4 on snooze banner, indigo border-l-2 on active nav items, two-color wordmark (M13.1), duration-150 on all task rows
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.5: Iconography — lucide-react installed; all emoji replaced with SVG in Sidebar, TaskActions, MoveFolderPopover, SnoozedListItem, NextTable, TaskDetail, Layout
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.6: Empty states — TaskDetailEmpty redesigned with ClipboardList icon + heading + keyboard shortcut hint; TaskTable empty states use CheckCircle2/Inbox SVG icons instead of emoji
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)
- [x] M13.7: Mobile responsive layout — hamburger drawer sidebar, full-width task list, list↔detail navigation, CREATED column hidden on mobile, py-3 touch targets
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (116/116 pass)

Source: Refactoring UI audit — 17 suggestions covering color, hierarchy, depth, icons, empty states, and mobile layout.

---

## Notes
- Boundary strategy: TypeScript strict mode + Zod schemas + Vitest
- Stack: Next.js 14 App Router, SQLite via Drizzle ORM + better-sqlite3, Tailwind CSS
- Single-user app, no authentication
- Zod v4.3.6 installed (not v3 — API is mostly compatible, `.nullable()`, `.datetime()` all work the same)
- Snooze resurface handled at query time (snooze_until <= now)
- Reference tag moves task to done; Waiting tag keeps task in inbox
- Follow-up tasks linked via parent_id forming a lineage tree
- Tests use `DATABASE_PATH=zerotask-test.db` (set in vitest.config.ts) — never touches zerotask.db
- `drizzle-kit generate` produced `src/db/migrations/0000_conscious_payback.sql`
- M9 spec added: remove waiting tag + w shortcut, remove reference auto-done + r shortcut, replace with classical multi-tag system (tags table, task_tags join table, sidebar nav, inline chips + autocomplete)
- M10 spec added: flat folders with goal string, move tasks from inbox, follow-ups inherit folder, sidebar CRUD
- M11 spec added: React Flow graph view for folder tasks, toggleable with table view, root node = folder goal
- M12 spec added: Next view — shallowest undone task per branch across all folders, server-side algorithm
- DB client singleton uses `ReturnType<typeof drizzle<typeof schema>>` to avoid explicit type import
- `src/lib/api-helpers.ts` — shared response helpers (ok, badRequest, notFound, serverError)
- Route handlers accept standard `Request` not `NextRequest` — makes them testable without Next.js runtime
- 57 integration tests passing across 5 test files
