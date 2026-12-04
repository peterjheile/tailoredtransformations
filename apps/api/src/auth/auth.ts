import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { PrismaClient } from '@tailoredtransformations/database';
import type { EmailService } from '../email/email.service.js';
import { createAuthOptions } from './auth.options.js';

interface AuthConfig {
  secret: string;
  baseURL: string;
  trustedOrigins: string[];
}

export function createAuth(
  prisma: PrismaClient,
  config: AuthConfig,
  emailService?: EmailService,
) {
  const options = createAuthOptions();

  return betterAuth({
    ...options,

    secret: config.secret,
    baseURL: config.baseURL,
    trustedOrigins: config.trustedOrigins,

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
  });
}
