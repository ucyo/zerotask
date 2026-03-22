import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const tasks = sqliteTable('tasks', {
  id:          text('id').primaryKey(),
  title:       text('title').notNull(),
  description: text('description'),
  status:      text('status', { enum: ['inbox', 'done'] }).notNull().default('inbox'),
  tag:         text('tag',    { enum: ['waiting', 'reference'] }),
  due_date:    integer('due_date'),      // unix ms, nullable
  snooze_until:integer('snooze_until'), // unix ms, nullable
  parent_id:   text('parent_id'),       // references tasks.id, nullable
  created_at:  integer('created_at').notNull(),
  updated_at:  integer('updated_at').notNull(),
})
