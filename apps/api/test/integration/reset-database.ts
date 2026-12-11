import type { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';

/**
 * Vide toutes les tables (sauf l'historique des migrations) pour isoler les tests d'intégration.
 * Refuse de s'exécuter ailleurs que sur une base dont le nom se termine par `_test`.
 */
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  const [row] = await prisma.$queryRaw<{ db: string }[]>`SELECT current_database() AS db`;
  if (!row?.db.endsWith('_test')) {
    throw new Error(
      `resetDatabase refusé sur la base « ${row?.db} » : seule une base *_test est autorisée.`,
    );
  }

  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT tablename AS name FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length === 0) return;

  const list = tables.map(({ name }) => `"public"."${name.replaceAll('"', '""')}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}
