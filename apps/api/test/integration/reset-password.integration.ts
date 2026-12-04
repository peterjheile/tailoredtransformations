import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';

describe('Password recovery integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';
  const redirectTo = `${origin}/admin/reset-password`;
  const newPassword = 'NewTestPassword123!';

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  beforeEach(async () => {
    await cleanTestDatabase(testApp.prisma);
    testApp.emailService.send.mockClear();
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

  async function requestPasswordReset(email: string) {
    return request(testApp.app.getHttpServer())
      .post('/api/auth/request-password-reset')
      .set('Origin', origin)
      .send({ email, redirectTo });
  }

  async function resetPassword(token: string) {
    return request(testApp.app.getHttpServer())
      .post('/api/auth/reset-password')
      .set('Origin', origin)
      .send({
        token,
        newPassword,
      });
  }

  async function getResetToken(): Promise<string> {
    const emailCall = testApp.emailService.send.mock.calls[0];

    if (!emailCall) {
      throw new Error('No password reset email was generated.');
    }

    const email = emailCall[0] as {
      to: string;
      subject: string;
      text: string;
    };

    const resetLink = email.text.match(/https?:\/\/\S+/)?.[0];

    if (!resetLink) {
      throw new Error('Password reset link was not found.');
    }

    const url = new URL(resetLink);

    const response = await request(testApp.app.getHttpServer())
      .get(`${url.pathname}${url.search}`)
      .expect(302);

    const callbackURL = new URL(response.headers.location);

    const token = callbackURL.searchParams.get('token');

    if (!token) {
      throw new Error('Password reset token was not found.');
    }

    return token;
  }

  it('should generate a password reset email', async () => {
    const { email } = await createTestUser(testApp.prisma);

    const response = await requestPasswordReset(email);

    expect(response.status).toBe(200);

    expect(testApp.emailService.send).toHaveBeenCalledTimes(1);

    expect(testApp.emailService.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: email,
        subject: 'Reset your password',
      }),
    );

    expect(await testApp.prisma.verification.count()).toBe(1);
  });

  it('should not reveal whether an email is registered', async () => {
    const { email } = await createTestUser(testApp.prisma);

    const registeredResponse = await requestPasswordReset(email);

    const unregisteredResponse = await requestPasswordReset(
      'unknown@example.com',
    );

    expect(registeredResponse.status).toBe(200);
    expect(unregisteredResponse.status).toBe(200);

    expect(unregisteredResponse.body).toEqual(registeredResponse.body);

    expect(testApp.emailService.send).toHaveBeenCalledTimes(1);
  });

  it('should reject an invalid reset token', async () => {
    const response = await resetPassword('invalid-token');

    expect(response.status).toBe(400);
  });

  it('should successfully reset a password', async () => {
    const { email, password } = await createTestUser(testApp.prisma);

    await requestPasswordReset(email);

    const token = await getResetToken();

    const response = await resetPassword(token);

    expect(response.status).toBe(200);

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

  it('should prevent reset token reuse', async () => {
    const { email } = await createTestUser(testApp.prisma);

    await requestPasswordReset(email);

    const token = await getResetToken();

    const firstResponse = await resetPassword(token);

    expect(firstResponse.status).toBe(200);

    const secondResponse = await resetPassword(token);

    expect(secondResponse.status).toBe(400);
  });

  it('should revoke all sessions after password recovery', async () => {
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

    await requestPasswordReset(email);

    const token = await getResetToken();

    const response = await resetPassword(token);

    expect(response.status).toBe(200);

    const firstSession = await firstAgent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await secondAgent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body).toBeNull();
    expect(secondSession.body).toBeNull();

    expect(
      await testApp.prisma.session.count({
        where: { userId: user.id },
      }),
    ).toBe(0);
  });

  it('should reject an expired reset token', async () => {
    const { email } = await createTestUser(testApp.prisma);

    await requestPasswordReset(email);

    const token = await getResetToken();

    await testApp.prisma.verification.updateMany({
      data: {
        expiresAt: new Date(Date.now() - 60_000),
      },
    });

    const response = await resetPassword(token);

    expect(response.status).toBe(400);
  });
});
