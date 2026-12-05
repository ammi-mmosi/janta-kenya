import { Inject, Injectable, Logger, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import type { Request, Response } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PrismaService extends PrismaClient {
  private static readonly logger = new Logger(PrismaService.name);
  private disconnecting = false;

  constructor(@Inject(REQUEST) request: Request & { res?: Response }) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL must be configured');
    }

    super({ adapter: new PrismaPg({ connectionString }) });

    const disconnect = () => {
      if (this.disconnecting) return;
      this.disconnecting = true;
      void this.$disconnect().catch((error: unknown) => {
        PrismaService.logger.error(
          'Failed to disconnect Prisma after the response',
          error instanceof Error ? error.stack : String(error),
        );
      });
    };

    request.res?.once('finish', disconnect);
    request.res?.once('close', disconnect);
  }
}
