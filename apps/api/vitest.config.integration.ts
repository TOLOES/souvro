import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './test/integration/test-database.js';

// Tests d'intégration
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.int-spec.ts'],
    globalSetup: ['./test/integration/global-setup.ts'],
    env: { DATABASE_URL: testDatabaseUrl() },
    fileParallelism: false,
  },
});
