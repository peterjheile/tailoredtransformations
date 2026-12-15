import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { PrismaClient } from '@tailoredtransformations/database';
import type { EmailService } from '../email/email.service.js';
import { createAuthOptions } from './auth.options.js';
import { APIError, createAuthMiddleware } from 'better-auth/api';

interface AuthConfig {
  secret: string;
  baseURL: string;
  trustedOrigins: string[];
  allowAdminEndpoints?: boolean;
  rateLimitEnabled?: boolean;
  useSecureCookies?: boolean;
}

export function createAuth(
  prisma: PrismaClient,
  config: AuthConfig,
  emailService?: EmailService,
) {
  const options = createAuthOptions();

  return betterAuth({
    ...options,

    rateLimit: {
      ...options.rateLimit,
      enabled: config.rateLimitEnabled ?? true,
    },

    secret: config.secret,
    baseURL: config.baseURL,
    trustedOrigins: config.trustedOrigins,

    advanced: {
      useSecureCookies: config.useSecureCookies ?? false,

      disableCSRFCheck: false,
      disableOriginCheck: false,

      crossSubDomainCookies: {
        enabled: false,
      },

      ipAddress: {
        ipAddressHeaders: ['x-real-ip'],
      },
    },

    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),

    emailAndPassword: {
      ...options.emailAndPassword,

      resetPasswordTokenExpiresIn: 60 * 15,
      revokeSessionsOnPasswordReset: true,

      sendResetPassword: emailService
        ? async ({ user, url }) => {
            await emailService.send({
              to: user.email,
              subject: 'Reset your password',
              text: [
                'A password reset was requested for your Tailored Transformations account.',
                '',
                'Use the following link to reset your password:',
                url,
                '',
                'This link expires in 15 minutes.',
                '',
                'If you did not request a password reset, you can ignore this email.',
              ].join('\n'),
            });
          }
        : undefined,
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (
          config.allowAdminEndpoints !== true &&
          ctx.path?.startsWith('/admin/')
        ) {
          throw new APIError('FORBIDDEN', {
            message: 'Administrative authentication endpoints are disabled.',
          });
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        const isVerification = ctx.path === '/two-factor/verify-totp';

        const isDisabling = ctx.path === '/two-factor/disable';

        if (!isVerification && !isDisabling) {
          return;
        }

        const previousSession = ctx.context.session;
        const newSession = ctx.context.newSession;

        if (!previousSession || !newSession) {
          return;
        }

        if (previousSession.user.id !== newSession.user.id) {
          return;
        }

        if (previousSession.session.token === newSession.session.token) {
          return;
        }

        await prisma.session.deleteMany({
          where: {
            userId: newSession.user.id,
            token: {
              not: newSession.session.token,
            },
          },
        });
      }),
    },

    // disabledPaths: [
    //   '/admin/create-user',
    //   '/admin/update-user',
    //   '/admin/set-role',
    //   '/admin/set-user-password',
    //   '/admin/remove-user',
    //   '/admin/list-users',
    //   '/admin/list-user-sessions',
    //   '/admin/revoke-user-session',
    //   '/admin/revoke-user-sessions',
    //   '/admin/ban-user',
    //   '/admin/unban-user',
    //   '/admin/impersonate-user',
    //   '/admin/stop-impersonating',
    //   '/admin/has-permission',
    //   '/admin/get-user',
    // ],
  });
}
