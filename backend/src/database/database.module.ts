import { Global, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';

/** Notion: `src/database/` holds the Prisma service and database module. Every module gets PrismaService from here. */
@Global()
@Module({
  imports: [PrismaModule],
  exports: [PrismaModule],
})
export class DatabaseModule {}
