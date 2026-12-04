import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';

describe('Authentication integration', () => {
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

  it('should sign in with valid credentials', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma);

    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password });

    expect(response.status).toBe(200);
    expect(response.body.user.id).toBe(user.id);
    expect(response.headers['set-cookie']).toBeDefined();

    const sessions = await testApp.prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessions).toBe(1);
  });

  it('should reject an incorrect password', async () => {
    const { email } = await createTestUser(testApp.prisma);

    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email,
        password: 'IncorrectPassword123!',
      });

    expect(response.status).toBe(401);
    expect(await testApp.prisma.session.count()).toBe(0);
  });

  it('should reject an unregistered email address', async () => {
    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({
        email: 'unknown@example.com',
        password: 'TestPassword123!',
      });

    expect(response.status).toBe(401);
    expect(await testApp.prisma.session.count()).toBe(0);
  });

  it('should retrieve an authenticated session', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    const response = await agent.get('/api/auth/get-session').expect(200);

    expect(response.body.user.id).toBe(user.id);
    expect(response.body.session.userId).toBe(user.id);
    expect(response.body.user.role).toBe('user');
  });

  it('should invalidate the session after signing out', async () => {
    const { user, email, password } = await createTestUser(testApp.prisma);

    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await agent.post('/api/auth/sign-out').set('Origin', origin).expect(200);

    const response = await agent.get('/api/auth/get-session').expect(200);

    expect(response.body).toBeNull();

    const sessions = await testApp.prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessions).toBe(0);
  });

  it('should reject public registration', async () => {
    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', origin)
      .send({
        name: 'Unauthorized User',
        email: 'registration@example.com',
        password: 'TestPassword123!',
      });

    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(response.status).toBeLessThan(500);

    expect(await testApp.prisma.user.count()).toBe(0);
    expect(await testApp.prisma.account.count()).toBe(0);
    expect(await testApp.prisma.session.count()).toBe(0);
  });
});
