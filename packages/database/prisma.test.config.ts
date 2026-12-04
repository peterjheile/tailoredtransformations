import { config } from 'dotenv';
import { resolve } from 'node:path';
import { defineConfig, env } from 'prisma/config';

config({
  path: resolve(import.meta.dirname, '../../.env'),
});

const databaseUrl = env('TEST_DATABASE_URL');

if (new URL(databaseUrl).pathname !== '/tailoredtransformations_test') {
  throw new Error('Invalid test database configuration.');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',

  migrations: {
    path: 'prisma/migrations',
  },

  datasource: {
    url: databaseUrl,
  },
});
