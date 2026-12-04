import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';

describe('Password change integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';
  const newPassword = 'NewTestPassword123!';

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

  it('should reject unauthenticated password changes', async () => {
    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: 'TestPassword123!',
        newPassword,
      });

    expect(response.status).toBe(401);
  });

  it('should reject an incorrect current password', async () => {
    const { email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    const response = await agent
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: 'IncorrectPassword123!',
        newPassword,
      });

    expect(response.status).toBe(400);
  });

  it('should reject passwords below the minimum length', async () => {
    const { email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    const response = await agent
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: password,
        newPassword: 'TooShort',
      });

    expect(response.status).toBe(400);
  });

  it('should successfully change the password', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    const previousAccount = await testApp.prisma.account.findFirstOrThrow({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
    });

    await agent
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: password,
        newPassword,
        revokeOtherSessions: true,
      })
      .expect(200);

    const updatedAccount = await testApp.prisma.account.findFirstOrThrow({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
    });

    expect(updatedAccount.password).toBeTruthy();
    expect(updatedAccount.password).not.toBe(previousAccount.password);
    expect(updatedAccount.password).not.toBe(newPassword);
  });

  it('should revoke other sessions after changing the password', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma);

    const firstAgent = request.agent(testApp.app.getHttpServer());

    const secondAgent = request.agent(testApp.app.getHttpServer());

    await firstAgent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await secondAgent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    expect(
      await testApp.prisma.session.count({
        where: { userId: user.id },
      }),
    ).toBe(2);

    await firstAgent
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: password,
        newPassword,
        revokeOtherSessions: true,
      })
      .expect(200);

    const firstSession = await firstAgent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await secondAgent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body.user.id).toBe(user.id);
    expect(secondSession.body).toBeNull();

    expect(
      await testApp.prisma.session.count({
        where: { userId: user.id },
      }),
    ).toBe(1);
  });

  it('should reject the old password and accept the new password', async () => {
    const { email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await agent
      .post('/api/auth/change-password')
      .set('Origin', origin)
      .send({
        currentPassword: password,
        newPassword,
        revokeOtherSessions: true,
      })
      .expect(200);

    await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(401);

    await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email,
        password: newPassword,
      })
      .expect(200);
  });
});
