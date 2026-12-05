import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@tailoredtransformations/database';

import { DatabaseService } from '../database/database.service.js';

import type { CreateServiceDto } from './dto/create-service.dto.js';
import type { UpdateServiceDto } from './dto/update-service.dto.js';

import {
  toPublicService,
  toAdminService,
  toServiceCreateData,
  toServiceUpdateData,
  type PublicService,
  type AdminService,
} from './mappers/service.mapper.js';

@Injectable()
export class ServicesService {
  constructor(private readonly database: DatabaseService) {}

  // Public operations

  async findAllPublished(): Promise<PublicService[]> {
    const services = await this.database.client.service.findMany({
      where: {
        isPublished: true,
      },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return services.map(toPublicService);
  }

  async findPublishedBySlug(slug: string): Promise<PublicService> {
    const service = await this.database.client.service.findFirst({
      where: {
        slug,
        isPublished: true,
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found.');
    }

    return toPublicService(service);
  }

  // Administrator operations

  async findAll(): Promise<AdminService[]> {
    const services = await this.database.client.service.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return services.map(toAdminService);
  }

  async findById(id: string): Promise<AdminService> {
    const service = await this.database.client.service.findUnique({
      where: { id },
    });

    if (!service) {
      throw new NotFoundException('Service not found.');
    }

    return toAdminService(service);
  }

  async create(dto: CreateServiceDto): Promise<AdminService> {
    try {
      const order = dto.order ?? (await this.getNextOrder());

      const service = await this.database.client.service.create({
        data: toServiceCreateData(dto, order),
      });

      return toAdminService(service);
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async update(id: string, dto: UpdateServiceDto): Promise<AdminService> {
    try {
      const service = await this.database.client.service.update({
        where: { id },
        data: toServiceUpdateData(dto),
      });

      return toAdminService(service);
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.database.client.service.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async reorder(ids: string[]): Promise<AdminService[]> {
    try {
      return await this.database.client.$transaction(
        async (tx) => {
          const services = await tx.service.findMany({
            select: {
              id: true,
            },
          });

          const existingIds = new Set(services.map((service) => service.id));

          if (
            ids.length !== services.length ||
            new Set(ids).size !== ids.length ||
            ids.some((id) => !existingIds.has(id))
          ) {
            throw new BadRequestException(
              'The ordered list must contain every existing service exactly once.',
            );
          }

          for (const [index, id] of ids.entries()) {
            await tx.service.update({
              where: { id },
              data: {
                order: index + 1,
              },
            });
          }

          const reorderedServices = await tx.service.findMany({
            orderBy: [{ order: 'asc' }, { id: 'asc' }],
          });

          return reorderedServices.map(toAdminService);
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'Services changed during reordering. Refresh and try again.',
        );
      }

      this.handlePrismaError(error);
    }
  }

  // Internal helpers

  private async getNextOrder(): Promise<number> {
    const result = await this.database.client.service.aggregate({
      _max: {
        order: true,
      },
    });

    return (result._max.order ?? 0) + 1;
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('A service with this slug already exists.');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Service not found.');
      }
    }

    throw error;
  }
}
