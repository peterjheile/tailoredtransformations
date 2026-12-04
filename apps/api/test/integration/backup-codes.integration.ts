import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { enrollTwoFactor, generateTotp } from './test-two-factor.js';

describe('Backup code management integration', () => {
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

  async function createEnrolledUser() {
    const credentials = await createTestUser(testApp.prisma, { role: 'admin' });

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email: credentials.email,
        password: credentials.password,
      })
      .expect(200);

    const enrollment = await enrollTwoFactor(agent, credentials.password);

    return {
      ...credentials,
      ...enrollment,
      agent,
    };
  }

  async function beginTwoFactorLogin(email: string, password: string) {
    const agent = request.agent(testApp.app.getHttpServer());

    const response = await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    expect(response.body.twoFactorRedirect).toBe(true);

    return agent;
  }

  it('should authenticate using a valid backup code', async () => {
    const { user, email, password, backupCodes } = await createEnrolledUser();

    const agent = await beginTwoFactorLogin(email, password);

    await agent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: backupCodes[0],
        trustDevice: false,
      })
      .expect(200);

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body.user.id).toBe(user.id);
    expect(session.body.user.twoFactorEnabled).toBe(true);
  });

  it('should reject an invalid backup code', async () => {
    const { email, password } = await createEnrolledUser();

    const agent = await beginTwoFactorLogin(email, password);

    await agent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: 'invalid-backup-code',
        trustDevice: false,
      })
      .expect(401);

    const session = await agent.get('/api/auth/get-session').expect(200);

    expect(session.body).toBeNull();
  });

  it('should prevent backup code reuse', async () => {
    const { email, password, backupCodes } = await createEnrolledUser();

    const firstAgent = await beginTwoFactorLogin(email, password);

    await firstAgent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: backupCodes[0],
        trustDevice: false,
      })
      .expect(200);

    const secondAgent = await beginTwoFactorLogin(email, password);

    await secondAgent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: backupCodes[0],
        trustDevice: false,
      })
      .expect(401);

    const session = await secondAgent.get('/api/auth/get-session').expect(200);

    expect(session.body).toBeNull();
  });

  it('should regenerate backup codes and invalidate previous codes', async () => {
    const { agent, email, password, backupCodes, totpURI } =
      await createEnrolledUser();

    const response = await agent
      .post('/api/auth/two-factor/generate-backup-codes')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    const newBackupCodes = response.body.backupCodes as string[];

    expect(newBackupCodes).toHaveLength(10);
    expect(newBackupCodes).not.toEqual(backupCodes);

    const oldCodeAgent = await beginTwoFactorLogin(email, password);

    await oldCodeAgent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: backupCodes[0],
        trustDevice: false,
      })
      .expect(401);

    const newCodeAgent = await beginTwoFactorLogin(email, password);

    await newCodeAgent
      .post('/api/auth/two-factor/verify-backup-code')
      .set('Origin', origin)
      .send({
        code: newBackupCodes[0],
        trustDevice: false,
      })
      .expect(200);

    const totpAgent = await beginTwoFactorLogin(email, password);

    await totpAgent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: generateTotp(totpURI),
        trustDevice: false,
      })
      .expect(200);
  });

  it('should reject backup code regeneration with an incorrect password', async () => {
    const { user, agent } = await createEnrolledUser();

    const previousConfiguration =
      await testApp.prisma.twoFactor.findFirstOrThrow({
        where: { userId: user.id },
      });

    await agent
      .post('/api/auth/two-factor/generate-backup-codes')
      .set('Origin', origin)
      .send({
        password: 'IncorrectPassword123!',
      })
      .expect(400);

    const updatedConfiguration =
      await testApp.prisma.twoFactor.findFirstOrThrow({
        where: { userId: user.id },
      });

    expect(updatedConfiguration.backupCodes).toBe(
      previousConfiguration.backupCodes,
    );
  });

  it('should reject disabling 2FA with an incorrect password', async () => {
    const { user, agent } = await createEnrolledUser();

    await agent
      .post('/api/auth/two-factor/disable')
      .set('Origin', origin)
      .send({
        password: 'IncorrectPassword123!',
      })
      .expect(400);

    const updatedUser = await testApp.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    expect(updatedUser.twoFactorEnabled).toBe(true);

    expect(
      await testApp.prisma.twoFactor.count({
        where: { userId: user.id },
      }),
    ).toBe(1);
  });

  it('should successfully disable two-factor authentication', async () => {
    const { user, agent, email, password } = await createEnrolledUser();

    await agent
      .post('/api/auth/two-factor/disable')
      .set('Origin', origin)
      .send({ password })
      .expect(200);

    const updatedUser = await testApp.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    expect(updatedUser.twoFactorEnabled).toBe(false);

    expect(
      await testApp.prisma.twoFactor.count({
        where: { userId: user.id },
      }),
    ).toBe(0);

    const newAgent = request.agent(testApp.app.getHttpServer());

    const response = await newAgent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    expect(response.body.twoFactorRedirect).not.toBe(true);

    const session = await newAgent.get('/api/auth/get-session').expect(200);

    expect(session.body.user.id).toBe(user.id);
    expect(session.body.user.twoFactorEnabled).toBe(false);
  });
});
