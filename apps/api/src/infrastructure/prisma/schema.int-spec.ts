import { resetDatabase } from '../../../test/integration/reset-database.js';
import { PrismaService } from './prisma.service.js';

// CA-1 (#9): the migrations create every table and constraint of the account schema.
describe('Account schema', () => {
  const prisma = new PrismaService();

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates the five account tables', async () => {
    const rows = await prisma.$queryRaw<{ tablename: string }[]>`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
      ORDER BY tablename`;
    expect(rows.map((r) => r.tablename)).toEqual([
      'invitations',
      'memberships',
      'organizations',
      'refresh_sessions',
      'users',
    ]);
  });

  it('rejects a second membership of the same user in the same organization', async () => {
    const user = await prisma.user.create({
      data: { email: 'alice@example.com', displayName: 'Alice', passwordHash: 'hash' },
    });
    const organization = await prisma.organization.create({
      data: { name: 'Alice', type: 'individual' },
    });
    const membership = { userId: user.id, organizationId: organization.id };

    await prisma.membership.create({ data: { ...membership, role: 'owner' } });

    await expect(
      prisma.membership.create({ data: { ...membership, role: 'viewer' } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });
});
