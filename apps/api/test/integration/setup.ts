import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { TEST_INTERNAL_API_KEY } from './test-config.js';

loadEnvFile(resolve(import.meta.dirname, '../../../../.env'));

const databaseUrl = process.env.TEST_DATABASE_URL;

if (!databaseUrl) {
  throw new Error('TEST_DATABASE_URL is not configured.');
}

if (new URL(databaseUrl).pathname !== '/tailoredtransformations_test') {
  throw new Error('Integration tests must use the test database.');
}

process.env.DATABASE_URL = databaseUrl;
process.env.INTERNAL_API_KEY = TEST_INTERNAL_API_KEY;
