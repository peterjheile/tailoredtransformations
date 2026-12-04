import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';

describe('Integration test utilities', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  beforeEach(async () => {
    await cleanTestDatabase(testApp.prisma);
  });

  afterAll(async () => {
    if (testApp) {
      try {
        await cleanTestDatabase(testApp.prisma);
      } finally {
        await testApp.app.close();
      }
    }
  });

  it('should create a regular user', async () => {
    const { user } = await createTestUser(testApp.prisma);

    expect(user.id).toBeDefined();
    expect(user.role).toBe('user');
  });

  it('should create an administrator', async () => {
    const { user } = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    expect(user.id).toBeDefined();
    expect(user.role).toBe('admin');
  });

  it('should store a hashed password', async () => {
    const { user, password } = await createTestUser(testApp.prisma);

    const account = await testApp.prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
    });

    expect(account?.password).toBeTruthy();
    expect(account?.password).not.toBe(password);
  });

  it('should remove test users and accounts', async () => {
    await createTestUser(testApp.prisma);

    await cleanTestDatabase(testApp.prisma);

    expect(await testApp.prisma.user.count()).toBe(0);
    expect(await testApp.prisma.account.count()).toBe(0);
  });
});
