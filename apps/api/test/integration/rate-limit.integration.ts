import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';

describe('Rate limiting integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';

  beforeAll(async () => {
    vi.stubEnv('NODE_ENV', 'development');

    testApp = await createTestApp();

    await cleanTestDatabase(testApp.prisma);
  });

  afterAll(async () => {
    try {
      if (testApp) {
        try {
          await cleanTestDatabase(testApp.prisma);
        } finally {
          await testApp.app.close();
        }
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('should rate limit repeated login attempts', async () => {
    const { email } = await createTestUser(testApp.prisma);

    const server = testApp.app.getHttpServer();

    for (let attempt = 0; attempt < 5; attempt++) {
      await request(server)
        .post('/api/auth/sign-in/email')
        .set('Origin', origin)
        .send({
          email,
          password: 'IncorrectPassword123!',
        })
        .expect(401);
    }

    await request(server)
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email,
        password: 'IncorrectPassword123!',
      })
      .expect(429);

    expect(await testApp.prisma.session.count()).toBe(0);
  });

  it('should rate limit repeated password recovery requests', async () => {
    const { email } = await createTestUser(testApp.prisma);

    const server = testApp.app.getHttpServer();

    testApp.emailService.send.mockClear();

    for (let attempt = 0; attempt < 3; attempt++) {
      await request(server)
        .post('/api/auth/request-password-reset')
        .set('Origin', origin)
        .send({
          email,
          redirectTo: `${origin}/admin/reset-password`,
        })
        .expect(200);
    }

    expect(testApp.emailService.send).toHaveBeenCalledTimes(3);

    await request(server)
      .post('/api/auth/request-password-reset')
      .set('Origin', origin)
      .send({
        email,
        redirectTo: `${origin}/admin/reset-password`,
      })
      .expect(429);

    expect(testApp.emailService.send).toHaveBeenCalledTimes(3);
  });
});
