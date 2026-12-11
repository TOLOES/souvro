import { resetDatabase } from '../../../test/integration/reset-database.js';
import { PrismaService } from './prisma.service.js';

describe('PrismaService', () => {
  const prisma = new PrismaService();

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('connects to the test database with migrations applied', async () => {
    const [row] = await prisma.$queryRaw<{ db: string }[]>`SELECT current_database() AS db`;
    expect(row?.db).toMatch(/_test$/);
    await expect(resetDatabase(prisma)).resolves.toBeUndefined();
  });
});
