import { Test, TestingModule } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { DatabaseService } from '../database/database.service.js';
import { vi } from 'vitest';

describe('HealthController', () => {
  let controller: HealthController;
  let module: TestingModule;

  const mockQueryRaw = vi.fn();

  beforeEach(async () => {
    mockQueryRaw.mockReset();

    module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: DatabaseService,
          useValue: {
            client: {
              $queryRaw: mockQueryRaw,
            },
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return a healthy status when the database is connected', async () => {
    mockQueryRaw.mockResolvedValue([{ result: 1 }]);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'connected',
    });

    expect(mockQueryRaw).toHaveBeenCalledTimes(1);
  });

  it('should throw an exception when the database is unavailable', async () => {
    mockQueryRaw.mockRejectedValue(new Error('Connection failed'));

    await expect(controller.check()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
