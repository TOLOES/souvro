import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Integration test database URL: DATABASE_URL_TEST when set, otherwise DATABASE_URL
 * with `_test` appended to the database name, so tests never touch the development database.
 */
export function testDatabaseUrl(): string {
  const rootEnv = fileURLToPath(new URL('../../../../.env', import.meta.url));
  if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

  const explicit = process.env['DATABASE_URL_TEST'];
  if (explicit) return explicit;

  const base = process.env['DATABASE_URL'];
  if (!base) {
    throw new Error('DATABASE_URL (or DATABASE_URL_TEST) is missing: copy .env.example to .env.');
  }
  const url = new URL(base);
  url.pathname = `${url.pathname}_test`;
  return url.toString();
}
