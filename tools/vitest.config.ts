import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['tools/**/*.spec.ts'],
    testTimeout: 30_000,
  },
});
