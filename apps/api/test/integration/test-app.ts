import { Test } from '@nestjs/testing';
import { vi } from 'vitest';

import { AppModule } from '../../src/app.module.js';
import { EmailService } from '../../src/email/email.service.js';
import { DatabaseService } from '../../src/database/database.service.js';

import type { Type } from '@nestjs/common';
import { AuthModule } from '../../src/auth/auth.module.js';

export async function createTestApp(controllers: Type<unknown>[] = []) {
  const emailService = {
    send: vi.fn().mockResolvedValue('test-email-id'),
  };

  const module = await Test.createTestingModule({
    imports: [AppModule, AuthModule],
    controllers,
  })
    .overrideProvider(EmailService)
    .useValue(emailService)
    .compile();

  const app = module.createNestApplication({
    bodyParser: false,
  });

  app.setGlobalPrefix('api');

  try {
    await app.init();

    const database = app.get(DatabaseService);

    const result = await database.client.$queryRaw<{ database: string }[]>`
    SELECT current_database() AS database
  `;

    if (result[0]?.database !== 'tailoredtransformations_test') {
      throw new Error('Test application connected to an incorrect database.');
    }

    return {
      app,
      prisma: database.client,
      emailService,
    };
  } catch (error) {
    await app.close();
    throw error;
  }
}
