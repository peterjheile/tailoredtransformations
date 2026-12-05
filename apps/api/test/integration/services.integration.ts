import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from 'vitest';

import request from 'supertest';

import { createTestApp } from './test-app.js';
import { cleanTestDatabase } from './test-database.js';
import { createTestUser } from './test-user.js';
import { enrollTwoFactor } from './test-two-factor.js';
import { createServicePayload } from './test-service.js';

describe('Services integration', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;

  const origin = 'http://localhost:3000';

  const publicEndpoint = '/api/services';
  const adminEndpoint = '/api/admin/services';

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

  async function signInAdmin() {
    const { email, password } = await createTestUser(
      testApp.prisma,
      { role: 'admin' },
    );

    const agent = request.agent(
      testApp.app.getHttpServer(),
    );

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await enrollTwoFactor(agent, password);

    return agent;
  }

  async function createService(
    agent: Awaited<ReturnType<typeof signInAdmin>>,
    overrides: Parameters<typeof createServicePayload>[0] = {},
  ) {
    const response = await agent
      .post(adminEndpoint)
      .set('Origin', origin)
      .send(createServicePayload(overrides))
      .expect(201);

    return response.body;
  }

  it('should return an empty public services list', async () => {
    const response = await request(
      testApp.app.getHttpServer(),
    )
      .get(publicEndpoint)
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('should reject unauthenticated administrator requests', async () => {
    const server = testApp.app.getHttpServer();

    await request(server)
      .get(adminEndpoint)
      .expect(401);

    await request(server)
      .post(adminEndpoint)
      .set('Origin', origin)
      .send(createServicePayload())
      .expect(401);

    expect(
      await testApp.prisma.service.count(),
    ).toBe(0);
  });

  it('should reject administrators without 2FA', async () => {
    const { email, password } = await createTestUser(
      testApp.prisma,
      { role: 'admin' },
    );

    const agent = request.agent(
      testApp.app.getHttpServer(),
    );

    await agent
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email, password })
      .expect(200);

    await agent
      .get(adminEndpoint)
      .expect(403);

    await agent
      .post(adminEndpoint)
      .set('Origin', origin)
      .send(createServicePayload())
      .expect(403);

    expect(
      await testApp.prisma.service.count(),
    ).toBe(0);
  });

  it('should create an unpublished service by default', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent);

    expect(service.id).toBeDefined();
    expect(service.isPublished).toBe(false);
    expect(service.order).toBe(1);

    const storedService =
      await testApp.prisma.service.findUniqueOrThrow({
        where: { id: service.id },
      });

    expect(storedService.title).toBe(service.title);
    expect(storedService.isPublished).toBe(false);

    await request(testApp.app.getHttpServer())
      .get(`${publicEndpoint}/${service.slug}`)
      .expect(404);
  });

  it('should return only published services in display order', async () => {
    const agent = await signInAdmin();

    const second = await createService(agent, {
      title: 'Second Service',
      isPublished: true,
      order: 2,
    });

    const first = await createService(agent, {
      title: 'First Service',
      isPublished: true,
      order: 1,
    });

    await createService(agent, {
      title: 'Hidden Service',
      isPublished: false,
      order: 3,
    });

    const response = await request(
      testApp.app.getHttpServer(),
    )
      .get(publicEndpoint)
      .expect(200);

    expect(
      response.body.map(
        (service: { slug: string }) => service.slug,
      ),
    ).toEqual([first.slug, second.slug]);

    expect(response.body[0]).not.toHaveProperty('id');
    expect(response.body[0]).not.toHaveProperty('isPublished');
    expect(response.body[0]).not.toHaveProperty('createdAt');
    expect(response.body[0]).not.toHaveProperty('updatedAt');
  });

  it('should retrieve a published service by slug', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent, {
      isPublished: true,
    });

    const response = await request(
      testApp.app.getHttpServer(),
    )
      .get(`${publicEndpoint}/${service.slug}`)
      .expect(200);

    expect(response.body.slug).toBe(service.slug);
    expect(response.body.title).toBe(service.title);
    expect(response.body.offerings).toEqual(service.offerings);
    expect(response.body.approach).toEqual(service.approach);
    expect(response.body.formats).toEqual(service.formats);
    expect(response.body.seo).toEqual(service.seo);
  });

  it('should retrieve unpublished services through the administrator API', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent);

    const list = await agent
      .get(adminEndpoint)
      .expect(200);

    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(service.id);

    const detail = await agent
      .get(`${adminEndpoint}/${service.id}`)
      .expect(200);

    expect(detail.body.id).toBe(service.id);
    expect(detail.body.isPublished).toBe(false);
  });

  it('should update and publish an existing service', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent);

    const response = await agent
      .patch(`${adminEndpoint}/${service.id}`)
      .set('Origin', origin)
      .send({
        title: 'Updated Advisory Service',
        isPublished: true,
        needs: [],
      })
      .expect(200);

    expect(response.body.title).toBe(
      'Updated Advisory Service',
    );

    expect(response.body.slug).toBe(service.slug);
    expect(response.body.isPublished).toBe(true);
    expect(response.body.needs).toEqual([]);
    expect(response.body.summary).toBe(service.summary);

    await request(testApp.app.getHttpServer())
      .get(`${publicEndpoint}/${service.slug}`)
      .expect(200);

    await agent
      .patch(`${adminEndpoint}/${service.id}`)
      .set('Origin', origin)
      .send({ isPublished: false })
      .expect(200);

    await request(testApp.app.getHttpServer())
      .get(`${publicEndpoint}/${service.slug}`)
      .expect(404);
  });

  it('should reject invalid service content and slug changes', async () => {
    const agent = await signInAdmin();

    const invalidPayloads = [
      { title: '' },
      { slug: 'Invalid Slug' },
      { slug: 'not-sure' },
      { icon: 'unsupported-icon' },
      { approach: [{ title: 'Missing body' }] },
      { isPublished: 'true' },
      { unexpectedField: 'not allowed' },
    ];

    for (const overrides of invalidPayloads) {
      await agent
        .post(adminEndpoint)
        .set('Origin', origin)
        .send({
          ...createServicePayload(),
          ...overrides,
        })
        .expect(400);
    }

    expect(
      await testApp.prisma.service.count(),
    ).toBe(0);

    const service = await createService(agent);

    await agent
      .patch(`${adminEndpoint}/${service.id}`)
      .set('Origin', origin)
      .send({ slug: 'changed-slug' })
      .expect(400);

    const storedService =
      await testApp.prisma.service.findUniqueOrThrow({
        where: { id: service.id },
      });

    expect(storedService.slug).toBe(service.slug);
  });

  it('should reject duplicate service slugs', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent);

    await agent
      .post(adminEndpoint)
      .set('Origin', origin)
      .send(
        createServicePayload({
          slug: service.slug,
        }),
      )
      .expect(409);

    expect(
      await testApp.prisma.service.count(),
    ).toBe(1);
  });

  it('should reorder services and reject incomplete ordering requests', async () => {
    const agent = await signInAdmin();

    const first = await createService(agent, {
      isPublished: true,
    });

    const second = await createService(agent, {
      isPublished: true,
    });

    const third = await createService(agent, {
      isPublished: true,
    });

    const ids = [third.id, first.id, second.id];

    const response = await agent
      .patch(`${adminEndpoint}/reorder`)
      .set('Origin', origin)
      .send({ ids })
      .expect(200);

    expect(
      response.body.map(
        (service: { id: string }) => service.id,
      ),
    ).toEqual(ids);

    expect(
      response.body.map(
        (service: { order: number }) => service.order,
      ),
    ).toEqual([1, 2, 3]);

    await agent
      .patch(`${adminEndpoint}/reorder`)
      .set('Origin', origin)
      .send({
        ids: [first.id, second.id],
      })
      .expect(400);

    const publicServices = await request(
      testApp.app.getHttpServer(),
    )
      .get(publicEndpoint)
      .expect(200);

    expect(
      publicServices.body.map(
        (service: { slug: string }) => service.slug,
      ),
    ).toEqual([
      third.slug,
      first.slug,
      second.slug,
    ]);
  });

  it('should permanently delete a service', async () => {
    const agent = await signInAdmin();

    const service = await createService(agent, {
      isPublished: true,
    });

    await agent
      .delete(`${adminEndpoint}/${service.id}`)
      .set('Origin', origin)
      .expect(204);

    expect(
      await testApp.prisma.service.count(),
    ).toBe(0);

    await agent
      .get(`${adminEndpoint}/${service.id}`)
      .expect(404);

    await request(testApp.app.getHttpServer())
      .get(`${publicEndpoint}/${service.slug}`)
      .expect(404);
  });
});