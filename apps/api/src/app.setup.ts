import type { INestApplication } from '@nestjs/common';

/** Settings shared by main.ts and the e2e tests, so the API is tested as it is served. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
}
