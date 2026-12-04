import { describe, it, expect, beforeAll, afterAll } from 'vitest';

import {
  createPrismaClient,
  type PrismaClient,
} from '@tailoredtransformations/database';

describe('Database integration', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = createPrismaClient(process.env.DATABASE_URL!);

    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it('should connect to PostgreSQL', async () => {
    const result = await prisma.$queryRaw`SELECT 1`;

    expect(result).toBeDefined();
  });

  it('should connect to the isolated test database', async () => {
    const result = await prisma.$queryRaw<{ database: string }[]>`
      SELECT current_database() AS database
    `;

    expect(result[0]?.database).toBe('tailoredtransformations_test');
  });
});
