import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { enrollTwoFactor } from './test-two-factor.js';

describe('Administrative endpoint restrictions', () => {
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

    await enrollTwoFactor(agent, credentials.password);

    return {
      ...credentials,
      agent,
    };
  }

  it('should block anonymous administrative requests', async () => {
    const response = await request(testApp.app.getHttpServer()).get(
      '/api/auth/admin/list-users',
    );

    expect(response.status).toBe(403);

    expect(response.body.message).toBe(
      'Administrative authentication endpoints are disabled.',
    );
  });

  it('should block administrative requests from regular users', async () => {
    const { agent } = await signIn('user');

    const response = await agent.get('/api/auth/admin/list-users');

    expect(response.status).toBe(403);

    expect(response.body.message).toBe(
      'Administrative authentication endpoints are disabled.',
    );
  });

  it('should block administrative requests from verified administrators', async () => {
    const { agent } = await signIn('admin');

    const listResponse = await agent.get('/api/auth/admin/list-users');

    expect(listResponse.status).toBe(403);

    expect(listResponse.body.message).toBe(
      'Administrative authentication endpoints are disabled.',
    );

    const createResponse = await agent
      .post('/api/auth/admin/create-user')
      .set('Origin', origin)
      .send({
        name: 'Unauthorized Account',
        email: 'unauthorized@example.com',
        password: 'TestPassword123!',
        role: 'admin',
      });

    expect(createResponse.status).toBe(403);

    expect(createResponse.body.message).toBe(
      'Administrative authentication endpoints are disabled.',
    );

    expect(await testApp.prisma.user.count()).toBe(1);
  });
});
