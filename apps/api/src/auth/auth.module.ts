import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';

import { DatabaseModule } from '../database/database.module.js';
import { DatabaseService } from '../database/database.service.js';
import { EmailModule } from '../email/email.module.js';
import { EmailService } from '../email/email.service.js';

import { createAuth } from './auth.js';

import { AdminGuard } from './guards/admin.guard.js';

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [DatabaseModule, EmailModule],

      inject: [DatabaseService, ConfigService, EmailService],

      useFactory: (
        database: DatabaseService,
        config: ConfigService,
        emailService: EmailService,
      ) => ({
        auth: createAuth(
          database.client,
          {
            secret: config.getOrThrow<string>('BETTER_AUTH_SECRET'),
            baseURL: config.getOrThrow<string>('BETTER_AUTH_URL'),
            trustedOrigins: [config.getOrThrow<string>('FRONTEND_URL')],
            allowAdminEndpoints: false,
            rateLimitEnabled: config.get<string>('NODE_ENV') !== 'test',
          },
          emailService,
        ),
      }),
    }),
  ],
  providers: [AdminGuard],
  controllers: [],
  exports: [BetterAuthModule, AdminGuard],
})
export class AuthModule {}
