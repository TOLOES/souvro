import type { INestApplication } from '@nestjs/common';

/** Réglages communs à main.ts et aux tests e2e, pour tester l'API telle qu'elle est servie. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
}
