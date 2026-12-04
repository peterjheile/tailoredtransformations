import { describe, it, expect, beforeAll, afterAll } from 'vitest';

import request from 'supertest';
import { createTestApp } from './test-app.js';

describe('Application integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp?.app.close();
  });

  it('should respond to the health endpoint', async () => {
    const response = await request(testApp.app.getHttpServer()).get(
      '/api/health',
    );

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      status: 'ok',
      database: 'connected',
    });
  });

  it('should use the isolated test database', async () => {
    const result = await testApp.prisma.$queryRaw<{ database: string }[]>`
      SELECT current_database() AS database
    `;

    expect(result[0]?.database).toBe('tailoredtransformations_test');
  });

  it('should respond to the Better Auth health endpoint', async () => {
    const response = await request(testApp.app.getHttpServer()).get(
      '/api/auth/ok',
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('should return no session for an anonymous request', async () => {
    const response = await request(testApp.app.getHttpServer()).get(
      '/api/auth/get-session',
    );

    expect(response.status).toBe(200);
    expect(response.body).toBeNull();
  });
});
