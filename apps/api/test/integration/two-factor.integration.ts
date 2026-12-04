import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { generateTotp, enrollTwoFactor } from './test-two-factor.js';

describe('Two-factor authentication integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';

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

  async function createAuthenticatedUser() {
    const credentials = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email: credentials.email,
        password: credentials.password,
      })
      .expect(200);

    return {
      ...credentials,
      agent,
    };
  }

  it('should reject unauthenticated enrollment', async () => {
    await request(testApp.app.getHttpServer())
      .post('/api/auth/two-factor/enable')
      .set('Origin', origin)
      .send({
        password: 'TestPassword123!',
      })
      .expect(401);
  });

  it('should reject enrollment with an incorrect password', async () => {
    const { agent } = await createAuthenticatedUser();

    const response = await agent
      .post('/api/auth/two-factor/enable')
      .set('Origin', origin)
      .send({
        password: 'IncorrectPassword123!',
      });

    expect(response.status).toBe(400);

    expect(await testApp.prisma.twoFactor.count()).toBe(0);
  });

  it('should generate an authenticator URI and backup codes', async () => {
    const { agent, password } = await createAuthenticatedUser();

    const response = await agent
      .post('/api/auth/two-factor/enable')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    expect(response.body.totpURI).toMatch(/^otpauth:\/\/totp\//);

    expect(response.body.backupCodes).toHaveLength(10);
  });

  it('should not enable 2FA before authenticator verification', async () => {
    const { user, agent, password } = await createAuthenticatedUser();

    await agent
      .post('/api/auth/two-factor/enable')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    const updatedUser = await testApp.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    expect(updatedUser.twoFactorEnabled).not.toBe(true);
  });

  it('should enable 2FA after successful verification', async () => {
    const { user, agent, password } = await createAuthenticatedUser();

    await enrollTwoFactor(agent, password);

    const updatedUser = await testApp.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    expect(updatedUser.twoFactorEnabled).toBe(true);

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body.user.id).toBe(user.id);
    expect(session.body.user.twoFactorEnabled).toBe(true);
  });

  it('should require two-factor verification after login', async () => {
    const { agent, email, password } = await createAuthenticatedUser();

    await enrollTwoFactor(agent, password);

    await agent.post('/api/auth/sign-out').set('Origin', origin).expect(200);

    const response = await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    expect(response.body.twoFactorRedirect).toBe(true);

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body).toBeNull();

    expect(await testApp.prisma.session.count()).toBe(0);
  });

  it('should reject an incorrect authenticator code', async () => {
    const { agent, email, password } = await createAuthenticatedUser();

    const { totpURI } = await enrollTwoFactor(agent, password);

    await agent.post('/api/auth/sign-out').set('Origin', origin).expect(200);

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    const validCode = generateTotp(totpURI);

    const incorrectCode = ((Number(validCode) + 1) % 1_000_000)
      .toString()
      .padStart(6, '0');

    const response = await agent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: incorrectCode,
        trustDevice: false,
      });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CODE');

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body).toBeNull();
  });

  it('should complete login with a valid authenticator code', async () => {
    const { user, agent, email, password } = await createAuthenticatedUser();

    const { totpURI } = await enrollTwoFactor(agent, password);

    await agent.post('/api/auth/sign-out').set('Origin', origin).expect(200);

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await agent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: generateTotp(totpURI),
        trustDevice: false,
      })
      .expect(200);

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body.user.id).toBe(user.id);
    expect(session.body.user.twoFactorEnabled).toBe(true);

    expect(
      await testApp.prisma.session.count({
        where: { userId: user.id },
      }),
    ).toBe(1);
  });
});
