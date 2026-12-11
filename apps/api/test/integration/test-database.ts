import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * URL de la base des tests d'intégration : DATABASE_URL_TEST si elle est définie, sinon DATABASE_URL
 * avec le nom de base suffixé par `_test`. Les tests ne touchent donc jamais la base de développement.
 */
export function testDatabaseUrl(): string {
  const rootEnv = fileURLToPath(new URL('../../../../.env', import.meta.url));
  if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

  const explicit = process.env['DATABASE_URL_TEST'];
  if (explicit) return explicit;

  const base = process.env['DATABASE_URL'];
  if (!base) {
    throw new Error(
      'DATABASE_URL (ou DATABASE_URL_TEST) est manquante : copie .env.example en .env.',
    );
  }
  const url = new URL(base);
  url.pathname = `${url.pathname}_test`;
  return url.toString();
}
