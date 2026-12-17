import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

import { Prisma } from '@tailoredtransformations/database';

import { DatabaseService } from '../database/database.service.js';
import { ImagesService } from '../images/images.service.js';
import { StorageService } from '../storage/storage.service.js';

import type { CreateServiceDto } from './dto/create-service.dto.js';
import type { UpdateServiceDto } from './dto/update-service.dto.js';
import type { ServiceImageDto } from './dto/service-image.dto.js';

import {
  toPublicService,
  toAdminService,
  toServiceCreateData,
  toServiceUpdateData,
  type PublicService,
  type AdminService,
} from './mappers/service.mapper.js';

interface ManagedServiceImage {
  imageKey: string;
  imageUrl: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
}

@Injectable()
export class ServicesService {
  private readonly logger = new Logger(ServicesService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly imagesService: ImagesService,
    private readonly storageService: StorageService,
  ) {}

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

  async create(
    dto: CreateServiceDto,
    imageBuffer?: Buffer,
  ): Promise<AdminService> {
    let uploadedImage: ManagedServiceImage | undefined;

    try {
      const order = dto.order ?? (await this.getNextOrder());

      if (imageBuffer !== undefined) {
        if (!dto.image) {
          throw new BadRequestException('Image alt text is required.');
        }

        uploadedImage = await this.uploadImage(imageBuffer, dto.image);
      } else if (dto.image) {
        throw new BadRequestException('An image file is required.');
      }

      const service = await this.database.client.service.create({
        data: {
          ...toServiceCreateData(dto, order),
          ...uploadedImage,
        },
      });

      return toAdminService(service);
    } catch (error) {
      if (uploadedImage) {
        await this.cleanupUnusedImage(uploadedImage.imageKey);
      }

      this.handlePrismaError(error);
    }
  }

  async update(
    id: string,
    dto: UpdateServiceDto,
    imageBuffer?: Buffer,
  ): Promise<AdminService> {
    let uploadedImage: ManagedServiceImage | undefined;
    let previousImageKey: string | null = null;

    try {
      const data = toServiceUpdateData(dto);

      const imageChanged = dto.image !== undefined || imageBuffer !== undefined;

      let where: Prisma.ServiceWhereUniqueInput = { id };

      if (imageChanged) {
        const existing = await this.database.client.service.findUnique({
          where: { id },
        });

        if (!existing) {
          throw new NotFoundException('Service not found.');
        }

        where = {
          id,
          updatedAt: existing.updatedAt,
          AND: [
            {
              imageKey: existing.imageKey,
              imageUrl: existing.imageUrl,
              imageAlt: existing.imageAlt,
            },
          ],
        };

        if (imageBuffer !== undefined) {
          if (!dto.image) {
            throw new BadRequestException('Image alt text is required.');
          }

          uploadedImage = await this.uploadImage(imageBuffer, dto.image);

          Object.assign(data, uploadedImage);

          previousImageKey = existing.imageKey;
        } else if (dto.image === null) {
          data.imageKey = null;
          data.imageUrl = null;
          data.imageAlt = null;
          data.imageWidth = null;
          data.imageHeight = null;

          previousImageKey = existing.imageKey;
        } else if (dto.image !== undefined) {
          if (!existing.imageUrl) {
            throw new BadRequestException(
              'An image must be uploaded before setting its alt text.',
            );
          }

          data.imageAlt = dto.image.alt;
        }
      }

      const service = await this.database.client.service.update({
        where,
        data,
      });

      if (previousImageKey) {
        await this.deleteImageSafely(previousImageKey);
      }

      return toAdminService(service);
    } catch (error) {
      if (uploadedImage) {
        await this.cleanupUnusedImage(uploadedImage.imageKey);
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025' &&
        (dto.image !== undefined || imageBuffer !== undefined)
      ) {
        throw new ConflictException(
          'The service changed during the update. Refresh and try again.',
        );
      }

      this.handlePrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const service = await this.database.client.service.delete({
        where: { id },
      });

      if (service.imageKey) {
        await this.deleteImageSafely(service.imageKey);
      }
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

  private async uploadImage(
    buffer: Buffer,
    dto: ServiceImageDto,
  ): Promise<ManagedServiceImage> {
    const processed = await this.imagesService.processImage(buffer);

    const key = `services/${randomUUID()}.webp`;

    try {
      const uploaded = await this.storageService.uploadObject({
        key,
        body: processed.buffer,
        contentType: processed.contentType,
        cacheControl: 'public, max-age=31536000, immutable',
      });

      return {
        imageKey: uploaded.key,
        imageUrl: uploaded.url,
        imageAlt: dto.alt,
        imageWidth: processed.width,
        imageHeight: processed.height,
      };
    } catch (error) {
      this.logger.error(
        `Failed to upload service image: ${key}`,
        error instanceof Error ? error.stack : 'Unknown storage error',
      );

      await this.deleteImageSafely(key);

      throw new ServiceUnavailableException(
        'The image could not be uploaded. Please try again.',
      );
    }
  }

  private async deleteImageSafely(key: string): Promise<void> {
    if (
      !/^services\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/i.test(
        key,
      )
    ) {
      this.logger.warn('Refused to delete an unmanaged service image.');
      return;
    }

    try {
      await this.storageService.deleteObject(key);
    } catch (error) {
      this.logger.error(
        `Failed to delete service image: ${key}`,
        error instanceof Error ? error.stack : 'Unknown storage error',
      );
    }
  }

  private async cleanupUnusedImage(key: string): Promise<void> {
    try {
      const existing = await this.database.client.service.findUnique({
        where: {
          imageKey: key,
        },
        select: {
          id: true,
        },
      });

      if (!existing) {
        await this.deleteImageSafely(key);
      }
    } catch (error) {
      this.logger.error(
        `Could not verify whether service image is unused: ${key}`,
        error instanceof Error ? error.stack : 'Unknown cleanup error',
      );
    }
  }
}
