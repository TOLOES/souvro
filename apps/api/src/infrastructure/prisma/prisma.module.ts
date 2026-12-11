import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** À importer une fois dans AppModule, par le premier module métier qui a besoin de la base. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
