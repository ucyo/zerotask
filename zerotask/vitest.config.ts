import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.ts'],
    // Run test files serially — they share the same SQLite file
    fileParallelism: false,
    env: {
      // Tests use a separate DB so they never touch zerotask.db
      DATABASE_PATH: path.join(path.resolve(__dirname), 'zerotask-test.db'),
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
