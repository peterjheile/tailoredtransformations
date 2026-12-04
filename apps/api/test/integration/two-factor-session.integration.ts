import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { enrollTwoFactor, generateTotp } from './test-two-factor.js';

describe('Two-factor session revocation integration', () => {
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

  async function signIn(email: string, password: string) {
    const agent = request.agent(testApp.app.getHttpServer());

    const response = await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    return {
      agent,
      requiresTwoFactor: response.body.twoFactorRedirect === true,
    };
  }

  async function countSessions(userId: string) {
    return testApp.prisma.session.count({
      where: { userId },
    });
  }

  it('should revoke other sessions when enabling 2FA', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    const first = await signIn(email, password);
    const second = await signIn(email, password);

    expect(await countSessions(user.id)).toBe(2);

    await enrollTwoFactor(second.agent, password);

    const firstSession = await first.agent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await second.agent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body).toBeNull();

    expect(secondSession.body.user.id).toBe(user.id);
    expect(secondSession.body.user.twoFactorEnabled).toBe(true);

    expect(await countSessions(user.id)).toBe(1);
  });

  it('should revoke other sessions when disabling 2FA', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    const first = await signIn(email, password);

    const { totpURI } = await enrollTwoFactor(first.agent, password);

    const second = await signIn(email, password);

    expect(second.requiresTwoFactor).toBe(true);

    await second.agent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: generateTotp(totpURI),
        trustDevice: false,
      })
      .expect(200);

    expect(await countSessions(user.id)).toBe(2);

    await first.agent
      .post('/api/auth/two-factor/disable')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    const firstSession = await first.agent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await second.agent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body.user.id).toBe(user.id);
    expect(firstSession.body.user.twoFactorEnabled).toBe(false);

    expect(secondSession.body).toBeNull();

    expect(await countSessions(user.id)).toBe(1);
  });

  it('should preserve other sessions during normal 2FA login', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    const first = await signIn(email, password);

    const { totpURI } = await enrollTwoFactor(first.agent, password);

    const second = await signIn(email, password);

    expect(second.requiresTwoFactor).toBe(true);

    await second.agent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: generateTotp(totpURI),
        trustDevice: false,
      })
      .expect(200);

    const firstSession = await first.agent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await second.agent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body.user.id).toBe(user.id);
    expect(secondSession.body.user.id).toBe(user.id);

    expect(await countSessions(user.id)).toBe(2);
  });

  it('should preserve existing sessions after failed enrollment verification', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma, {
      role: 'admin',
    });

    const first = await signIn(email, password);
    const second = await signIn(email, password);

    const enrollment = await second.agent
      .post('/api/auth/two-factor/enable')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    const validCode = generateTotp(enrollment.body.totpURI);

    const incorrectCode = ((Number(validCode) + 1) % 1_000_000)
      .toString()
      .padStart(6, '0');

    await second.agent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: incorrectCode,
        trustDevice: false,
      })
      .expect(401);

    const firstSession = await first.agent
      .get('/api/auth/get-session')
      .expect(200);

    const secondSession = await second.agent
      .get('/api/auth/get-session')
      .expect(200);

    expect(firstSession.body.user.id).toBe(user.id);
    expect(secondSession.body.user.id).toBe(user.id);

    expect(secondSession.body.user.twoFactorEnabled).not.toBe(true);

    expect(await countSessions(user.id)).toBe(2);
  });
});
