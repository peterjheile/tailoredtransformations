import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';

import { DatabaseModule } from '../database/database.module.js';
import { DatabaseService } from '../database/database.service.js';
import { EmailModule } from '../email/email.module.js';
import { EmailService } from '../email/email.service.js';

import { createAuth } from './auth.js';

import { AdminGuard } from './guards/admin.guard.js';
import { InternalApiKeyGuard } from './guards/internal-api-key.guard.js';

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [DatabaseModule, EmailModule],

      inject: [DatabaseService, ConfigService, EmailService],

      useFactory: (
        database: DatabaseService,
        config: ConfigService,
        emailService: EmailService,
      ) => {
        const isProduction = config.get<string>('NODE_ENV') === 'production';

        const baseURL = new URL(config.getOrThrow<string>('BETTER_AUTH_URL'));

        const frontendURL = new URL(config.getOrThrow<string>('FRONTEND_URL'));

        if (
          isProduction &&
          (baseURL.protocol !== 'https:' || frontendURL.protocol !== 'https:')
        ) {
          throw new Error('Production authentication requires HTTPS.');
        }

        if (baseURL.origin !== frontendURL.origin) {
          throw new Error(
            'BETTER_AUTH_URL and FRONTEND_URL must use the same origin.',
          );
        }

        return {
          auth: createAuth(
            database.client,
            {
              secret: config.getOrThrow<string>('BETTER_AUTH_SECRET'),
              baseURL: baseURL.origin,
              trustedOrigins: [frontendURL.origin],
              allowAdminEndpoints: false,
              rateLimitEnabled: config.get<string>('NODE_ENV') !== 'test',
              useSecureCookies: isProduction || baseURL.protocol === 'https:',
            },
            emailService,
          ),

          bodyParser: {
            json: {
              enabled: true,
              limit: '256kb',
            },
            urlencoded: {
              enabled: true,
              extended: false,
              limit: '32kb',
              parameterLimit: 100,
            },
            rawBody: false,
          },
        };
      },
    }),
  ],
  providers: [AdminGuard, InternalApiKeyGuard],
  controllers: [],
  exports: [BetterAuthModule, AdminGuard, InternalApiKeyGuard],
})
export class AuthModule {}
