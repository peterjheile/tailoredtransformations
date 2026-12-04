import { randomUUID } from 'node:crypto';

import type { PrismaClient } from '@tailoredtransformations/database';
import { createAuth } from '../../src/auth/auth.js';

interface TestUserOptions {
  name?: string;
  email?: string;
  password?: string;
  role?: 'admin' | 'user';
}

export async function createTestUser(
  prisma: PrismaClient,
  options: TestUserOptions = {},
) {
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  const frontendURL = process.env.FRONTEND_URL;

  if (!secret || !baseURL || !frontendURL) {
    throw new Error('Missing test authentication configuration.');
  }

  const auth = createAuth(prisma, {
    secret,
    baseURL,
    trustedOrigins: [frontendURL],
    allowAdminEndpoints: true,
  });

  const name = options.name ?? 'Test User';
  const email = options.email ?? `${randomUUID()}@example.com`;
  const password = options.password ?? 'TestPassword123!';
  const role = options.role ?? 'user';

  const result = await auth.api.createUser({
    body: {
      name,
      email,
      password,
      role,
    },
  });

  return {
    user: result.user,
    email,
    password,
  };
}
