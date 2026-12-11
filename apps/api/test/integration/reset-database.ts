import type { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';

/**
 * Empties every table (except the migration history) to isolate integration tests.
 * Refuses to run on any database whose name does not end with `_test`.
 */
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  const [row] = await prisma.$queryRaw<{ db: string }[]>`SELECT current_database() AS db`;
  if (!row?.db.endsWith('_test')) {
    throw new Error(
      `resetDatabase refused on database "${row?.db}": only a *_test database is allowed.`,
    );
  }

  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT tablename AS name FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length === 0) return;

  const list = tables.map(({ name }) => `"public"."${name.replaceAll('"', '""')}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}
