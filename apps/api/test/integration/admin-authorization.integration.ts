import { Controller, Get } from '@nestjs/common';

import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { RequireAdmin } from '../../src/auth/decorators/require-admin.decorator.js';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { enrollTwoFactor, generateTotp } from './test-two-factor.js';

import { TEST_INTERNAL_API_KEY } from './test-config.js';

@Controller('admin/test')
@RequireAdmin()
class AdminTestController {
  @Get()
  test() {
    return {
      authorized: true,
    };
  }
}

describe('Administrator authorization integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';

  beforeAll(async () => {
    testApp = await createTestApp([AdminTestController]);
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

  async function signIn(role: 'admin' | 'user') {
    const credentials = await createTestUser(testApp.prisma, { role });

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

  it('should reject unauthenticated requests', async () => {
    await request(testApp.app.getHttpServer())
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(401);
  });

  it('should reject regular users even with 2FA enabled', async () => {
    const { agent, password } = await signIn('user');

    await enrollTwoFactor(agent, password);

    await agent
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(403);
  });

  it('should reject administrators without 2FA', async () => {
    const { agent } = await signIn('admin');

    const response = await agent
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(403);

    expect(response.body.code).toBe('TWO_FACTOR_REQUIRED');
  });

  it('should allow administrators with verified 2FA', async () => {
    const { agent, password } = await signIn('admin');

    await enrollTwoFactor(agent, password);

    const response = await agent
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(200);

    expect(response.body.authorized).toBe(true);
  });

  it('should reject administrators with an incomplete 2FA login', async () => {
    const { agent, email, password } = await signIn('admin');

    const { totpURI } = await enrollTwoFactor(agent, password);

    const newAgent = request.agent(testApp.app.getHttpServer());

    const response = await newAgent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    expect(response.body.twoFactorRedirect).toBe(true);

    await newAgent
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(401);

    await newAgent
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', origin)
      .send({
        code: generateTotp(totpURI),
        trustDevice: false,
      })
      .expect(200);

    await newAgent
      .get('/api/admin/test')
      .set('x-internal-api-key', TEST_INTERNAL_API_KEY)
      .expect(200);
  });

  it('should reject administrators without an internal API key', async () => {
    const { agent, password } = await signIn('admin');

    await enrollTwoFactor(agent, password);

    await agent.get('/api/admin/test').expect(401);
  });

  it('should reject administrators with an incorrect internal API key', async () => {
    const { agent, password } = await signIn('admin');

    await enrollTwoFactor(agent, password);

    await agent
      .get('/api/admin/test')
      .set('x-internal-api-key', 'b'.repeat(64))
      .expect(401);
  });
});
