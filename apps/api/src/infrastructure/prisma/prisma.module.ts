import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** To be imported once in AppModule, by the first feature module that needs the database. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
