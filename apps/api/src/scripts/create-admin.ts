import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { createPrismaClient } from '@tailoredtransformations/database';
import { createAuth } from '../auth/auth.js';

loadEnvFile(resolve(import.meta.dirname, '../../../../.env'));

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

  const prisma = createPrismaClient(databaseUrl);

  try {
    const auth = createAuth(prisma, {
      secret,
      baseURL,
      trustedOrigins: [frontendURL],
      allowAdminEndpoints: true,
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
