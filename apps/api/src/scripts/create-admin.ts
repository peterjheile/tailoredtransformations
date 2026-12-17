import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { createPrismaClient } from '@tailoredtransformations/database';
import { createAuth } from '../auth/auth.js';
import { existsSync } from 'node:fs';

const envPath = resolve(import.meta.dirname, '../../../../.env');

if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  const frontendURL = process.env.FRONTEND_URL;

  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!databaseUrl || !secret || !baseURL || !frontendURL) {
    throw new Error('Missing authentication configuration.');
  }

  if (!name || !email || !password) {
    throw new Error('Missing administrator credentials.');
  }

  if (password.length < 12 || password.length > 128) {
    throw new Error(
      'Administrator password must be between 12 and 128 characters.',
    );
  }

  const authOrigin = new URL(baseURL);
  const frontendOrigin = new URL(frontendURL);

  const isProduction = process.env.NODE_ENV === 'production';

  if (
    isProduction &&
    (authOrigin.protocol !== 'https:' || frontendOrigin.protocol !== 'https:')
  ) {
    throw new Error('Production authentication requires HTTPS.');
  }

  if (authOrigin.origin !== frontendOrigin.origin) {
    throw new Error(
      'BETTER_AUTH_URL and FRONTEND_URL must use the same origin.',
    );
  }

  const prisma = createPrismaClient(databaseUrl);

  try {
    const auth = createAuth(prisma, {
      secret,
      baseURL: authOrigin.origin,
      trustedOrigins: [frontendOrigin.origin],
      allowAdminEndpoints: true,
      useSecureCookies: isProduction || authOrigin.protocol === 'https:',
    });

    const result = await auth.api.createUser({
      body: {
        name,
        email,
        password,
        role: 'admin',
      },
    });

    console.log('Administrator created:', result.user.email);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
