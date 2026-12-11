import { resetDatabase } from '../../../test/integration/reset-database.js';
import { PrismaService } from './prisma.service.js';

describe("Unicité de l'email", () => {
  const prisma = new PrismaService();

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('Reject an email address that is already in use with different casing', async () => {
    await prisma.user.create({
      data: { email: 'Alice@Example.com', displayName: 'Alice', passwordHash: 'hash' },
    });

    await expect(
      prisma.user.create({
        data: { email: 'alice@example.com', displayName: 'Alice bis', passwordHash: 'hash' },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });
});
