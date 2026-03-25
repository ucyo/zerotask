import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core'

export const folders = sqliteTable('folders', {
  id:         text('id').primaryKey(),
  name:       text('name').notNull(),
  goal:       text('goal').notNull(),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at').notNull(),
})

export const tasks = sqliteTable('tasks', {
  id:           text('id').primaryKey(),
  title:        text('title').notNull(),
  description:  text('description'),
  status:       text('status', { enum: ['inbox', 'done'] }).notNull().default('inbox'),
  due_date:     integer('due_date'),      // unix ms, nullable
  snooze_until: integer('snooze_until'), // unix ms, nullable
  parent_id:    text('parent_id'),       // references tasks.id, nullable
  folder_id:    text('folder_id').references(() => folders.id), // nullable
  created_at:   integer('created_at').notNull(),
  updated_at:   integer('updated_at').notNull(),
})

export const tags = sqliteTable('tags', {
  id:   text('id').primaryKey(),
  name: text('name').notNull().unique(),
})

export const taskTags = sqliteTable('task_tags', {
  task_id: text('task_id').notNull().references(() => tasks.id),
  tag_id:  text('tag_id').notNull().references(() => tags.id),
}, (t) => [
  primaryKey({ columns: [t.task_id, t.tag_id] }),
])
