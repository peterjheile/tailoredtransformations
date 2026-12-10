import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { CreateInquiryDto } from './dto/create-inquiry.dto.js';
import { InquiryNotificationService } from './inquiry-notification.service.js';
import { Prisma } from '@tailoredtransformations/database';
import type { UpdateInquiryStatusDto } from './dto/update-inquiry-status.dto.js';
import {
  toAdminInquiryResponse,
  type AdminInquiryResponse,
} from './mappers/inquiry.mapper.js';

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger(InquiriesService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly notificationService: InquiryNotificationService,
  ) {}

  async create(dto: CreateInquiryDto): Promise<{ id: string }> {
    let serviceSlug: string | null = null;
    let serviceTitle: string | null = null;

    if (dto.service) {
      const service = await this.database.client.service.findUnique({
        where: {
          slug: dto.service,
          isPublished: true,
        },
        select: {
          slug: true,
          title: true,
        },
      });

      if (!service) {
        throw new BadRequestException({
          message: 'The selected service is no longer available.',
          errors: {
            service: 'Please choose an available service.',
          },
        });
      }

      serviceSlug = service.slug;
      serviceTitle = service.title;
    }

    const inquiry = await this.database.client.inquiry.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone || null,
        organization: dto.organization || null,
        serviceSlug,
        serviceTitle,
        message: dto.message,
        preferredContact: dto.preferredContact === 'phone' ? 'PHONE' : 'EMAIL',
        consentAt: new Date(),
      },
    });

    try {
      await this.notificationService.send(inquiry);
    } catch {
      this.logger.error(
        `Failed to send notification for inquiry ${inquiry.id}.`,
      );

      return { id: inquiry.id };
    }

    try {
      await this.database.client.inquiry.update({
        where: {
          id: inquiry.id,
        },
        data: {
          notificationSentAt: new Date(),
        },
      });
    } catch {
      this.logger.error(
        `Notification accepted but timestamp could not be recorded for inquiry ${inquiry.id}.`,
      );
    }

    return { id: inquiry.id };
  }

  async findAll(): Promise<AdminInquiryResponse[]> {
    const inquiries = await this.database.client.inquiry.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return inquiries.map(toAdminInquiryResponse);
  }

  async findOne(id: string): Promise<AdminInquiryResponse> {
    const inquiry = await this.database.client.inquiry.findUnique({
      where: { id },
    });

    if (!inquiry) {
      throw new NotFoundException('Inquiry not found.');
    }

    return toAdminInquiryResponse(inquiry);
  }

  async updateStatus(
    id: string,
    dto: UpdateInquiryStatusDto,
  ): Promise<AdminInquiryResponse> {
    const statusMap = {
      new: 'NEW',
      read: 'READ',
      archived: 'ARCHIVED',
    } as const;

    try {
      const inquiry = await this.database.client.inquiry.update({
        where: { id },
        data: {
          status: statusMap[dto.status],
        },
      });

      return toAdminInquiryResponse(inquiry);
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.database.client.inquiry.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private handlePrismaError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException('Inquiry not found.');
    }

    throw error;
  }
}
