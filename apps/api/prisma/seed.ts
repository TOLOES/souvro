// Demo accounts, created by `pnpm db:seed`. Idempotent: every row is an upsert on a stable key.
import { hash } from '@node-rs/argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/infrastructure/prisma/generated/client.js';
import type {
  MembershipRole,
  OrganizationType,
} from '../src/infrastructure/prisma/generated/enums.js';

const DEMO_PASSWORD = 'souvro-demo';
const AGENCY_ID = 'edcbd9dc-73ec-4ae4-9405-4a6179986fb1';
const INDIVIDUAL_ID = '38fd583d-6b74-4f11-8e73-3544921deb2b';

const organizations: { id: string; name: string; type: OrganizationType }[] = [
  { id: INDIVIDUAL_ID, name: 'Patrimoine de Camille Martin', type: 'individual' },
  { id: AGENCY_ID, name: 'Agence Horizon Immobilier', type: 'agency' },
];

const DEMO_ACCOUNTS: {
  email: string;
  displayName: string;
  organizationId: string;
  role: MembershipRole;
}[] = [
  {
    email: 'particulier@souvro.local',
    displayName: 'Camille Martin',
    organizationId: INDIVIDUAL_ID,
    role: 'owner',
  },
  {
    email: 'agence@souvro.local',
    displayName: 'Julien Bernard',
    organizationId: AGENCY_ID,
    role: 'owner',
  },
  {
    email: 'gestionnaire@souvro.local',
    displayName: 'Sarah Petit',
    organizationId: AGENCY_ID,
    role: 'manager',
  },
  {
    email: 'lecteur@souvro.local',
    displayName: 'Thomas Leroy',
    organizationId: AGENCY_ID,
    role: 'viewer',
  },
];

async function seed(prisma: PrismaClient): Promise<void> {
  const passwordHash = await hash(DEMO_PASSWORD);

  for (const { id, name, type } of organizations) {
    await prisma.organization.upsert({ where: { id }, update: {}, create: { id, name, type } });
  }

  for (const { email, displayName, organizationId, role } of DEMO_ACCOUNTS) {
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, displayName, passwordHash },
    });
    await prisma.membership.upsert({
      where: { userId_organizationId: { userId: user.id, organizationId } },
      update: {},
      create: { userId: user.id, organizationId, role },
    });
  }
}

// The demo password is public (README): never create these accounts on a production database.
if (process.env['NODE_ENV'] === 'production') {
  throw new Error('The demo seed must not run in production (NODE_ENV=production).');
}

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) {
  throw new Error('DATABASE_URL is missing: copy .env.example to .env.');
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  await seed(prisma);
  console.log(`Seed complete: ${DEMO_ACCOUNTS.length} demo accounts.`);
} finally {
  await prisma.$disconnect();
}
