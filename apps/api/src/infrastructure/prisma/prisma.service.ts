import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client.js';

/**
 * Client Prisma partagé par les repositories. Seule la couche infrastructure l'importe (règle ESLint).
 * Depuis Prisma 7, la connexion passe par un adaptateur de driver (ici `pg`) : il n'y a plus de moteur Rust.
 * La connexion s'ouvre à la première requête.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    const connectionString = process.env['DATABASE_URL'];
    if (!connectionString) {
      throw new Error('DATABASE_URL est manquante : copie .env.example en .env.');
    }
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
