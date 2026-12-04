import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { PrismaClient } from '@tailoredtransformations/database';
import { createAuthOptions } from './auth.options.js';

interface AuthConfig {
  secret: string;
  baseURL: string;
  trustedOrigins: string[];
}

export function createAuth(prisma: PrismaClient, config: AuthConfig) {
  return betterAuth({
    ...createAuthOptions(),

    secret: config.secret,
    baseURL: config.baseURL,
    trustedOrigins: config.trustedOrigins,

    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
  });
}
