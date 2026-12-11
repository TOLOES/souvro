import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { PrismaService } from '../src/infrastructure/prisma/prisma.service.js';
import { resetDatabase } from '../test/integration/reset-database.js';

const apiRoot = fileURLToPath(new URL('..', import.meta.url));

async function runSeed(): Promise<void> {
  await promisify(execFile)('pnpm', ['exec', 'tsx', 'prisma/seed.ts'], {
    cwd: apiRoot,
    env: process.env,
  });
}

describe('Seed des comptes de démonstration', () => {
  const prisma = new PrismaService();

  beforeAll(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('CA-3 : lancé deux fois, crée chaque compte une seule fois avec son appartenance', async () => {
    await runSeed();
    await runSeed();

    expect(await prisma.user.count()).toBe(4);
    expect(await prisma.organization.count()).toBe(2);
    expect(await prisma.membership.count()).toBe(4);

    const memberships = await prisma.membership.findMany({
      select: {
        role: true,
        user: { select: { email: true } },
        organization: { select: { type: true } },
      },
      orderBy: { user: { email: 'asc' } },
    });
    
    expect(memberships.map((m) => [m.user.email, m.organization.type, m.role])).toEqual([
      ['agence@souvro.local', 'agency', 'owner'],
      ['gestionnaire@souvro.local', 'agency', 'manager'],
      ['lecteur@souvro.local', 'agency', 'viewer'],
      ['particulier@souvro.local', 'individual', 'owner'],
    ]);

    const users = await prisma.user.findMany({ select: { passwordHash: true } });
    for (const { passwordHash } of users) {
      expect(passwordHash).toMatch(/^\$argon2id\$/);
    }
  }, 60_000);
});
