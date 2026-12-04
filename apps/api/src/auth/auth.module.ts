import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';

import { DatabaseModule } from '../database/database.module.js';
import { DatabaseService } from '../database/database.service.js';
import { createAuth } from './auth.js';
import { AuthController } from './auth.controller.js';

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [DatabaseModule],
      inject: [DatabaseService, ConfigService],
      useFactory: (database: DatabaseService, config: ConfigService) => ({
        auth: createAuth(database.client, {
          secret: config.getOrThrow<string>('BETTER_AUTH_SECRET'),
          baseURL: config.getOrThrow<string>('BETTER_AUTH_URL'),
          trustedOrigins: [config.getOrThrow<string>('FRONTEND_URL')],
        }),
      }),
    }),
  ],
  exports: [BetterAuthModule],
  controllers: [AuthController],
})
export class AuthModule {}
