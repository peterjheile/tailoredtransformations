import type { Prisma, Service } from '@tailoredtransformations/database';

import type { CreateServiceDto } from '../dto/create-service.dto.js';
import type { UpdateServiceDto } from '../dto/update-service.dto.js';

export function toPublicService(service: Service) {
  const image =
    service.imageUrl !== null &&
    service.imageAlt !== null &&
    service.imageWidth !== null &&
    service.imageHeight !== null
      ? {
          src: service.imageUrl,
          alt: service.imageAlt,
          width: service.imageWidth,
          height: service.imageHeight,
        }
      : undefined;

  return {
    slug: service.slug,
    title: service.title,
    shortTitle: service.shortTitle,
    tagline: service.tagline,
    audience: service.audience,
    icon: service.icon,
    order: service.order,
    image,

    summary: service.summary,
    fit: service.fit,
    needs: service.needs,
    approach: service.approach,

    offerings: {
      heading: service.offeringsHeading,
      items: service.offerings,
    },

    formats: service.formats,
    idealClients: service.idealClients,
    outcomes: service.outcomes,

    seo: {
      title: service.seoTitle,
      description: service.seoDescription,
    },
  };
}

export type PublicService = ReturnType<typeof toPublicService>;

export function toAdminService(service: Service) {
  return {
    ...toPublicService(service),
    id: service.id,
    isPublished: service.isPublished,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}

export type AdminService = ReturnType<typeof toAdminService>;

export function toServiceCreateData(
  dto: CreateServiceDto,
  order: number,
): Prisma.ServiceCreateInput {
  return {
    slug: dto.slug,
    title: dto.title,
    shortTitle: dto.shortTitle,
    tagline: dto.tagline,
    audience: dto.audience,
    icon: dto.icon,
    order,
    isPublished: dto.isPublished ?? false,

    summary: dto.summary,
    fit: dto.fit,

    imageUrl: dto.image?.src ?? null,
    imageAlt: dto.image?.alt ?? null,
    imageWidth: dto.image?.width ?? null,
    imageHeight: dto.image?.height ?? null,

    needs: dto.needs,

    approach: dto.approach.map((step) => ({
      title: step.title,
      body: step.body,
    })),

    offeringsHeading: dto.offerings.heading,
    offerings: dto.offerings.items,

    formats: dto.formats.map((format) => ({
      name: format.name,
      length: format.length,
      summary: format.summary,
      ...(format.includes !== undefined ? { includes: format.includes } : {}),
    })),

    idealClients: dto.idealClients,
    outcomes: dto.outcomes,

    seoTitle: dto.seo.title,
    seoDescription: dto.seo.description,
  };
}

export function toServiceUpdateData(
  dto: UpdateServiceDto,
): Prisma.ServiceUpdateInput {
  const data: Prisma.ServiceUpdateInput = {};

  if (dto.title !== undefined) data.title = dto.title;
  if (dto.shortTitle !== undefined) data.shortTitle = dto.shortTitle;
  if (dto.tagline !== undefined) data.tagline = dto.tagline;
  if (dto.audience !== undefined) data.audience = dto.audience;
  if (dto.icon !== undefined) data.icon = dto.icon;
  if (dto.order !== undefined) data.order = dto.order;

  if (dto.isPublished !== undefined) {
    data.isPublished = dto.isPublished;
  }

  if (dto.summary !== undefined) data.summary = dto.summary;
  if (dto.fit !== undefined) data.fit = dto.fit;

  if (dto.image !== undefined) {
    data.imageUrl = dto.image?.src ?? null;
    data.imageAlt = dto.image?.alt ?? null;
    data.imageWidth = dto.image?.width ?? null;
    data.imageHeight = dto.image?.height ?? null;
  }

  if (dto.needs !== undefined) data.needs = dto.needs;

  if (dto.approach !== undefined) {
    data.approach = dto.approach.map((step) => ({
      title: step.title,
      body: step.body,
    }));
  }

  if (dto.offerings !== undefined) {
    data.offeringsHeading = dto.offerings.heading;
    data.offerings = dto.offerings.items;
  }

  if (dto.formats !== undefined) {
    data.formats = dto.formats.map((format) => ({
      name: format.name,
      length: format.length,
      summary: format.summary,
      ...(format.includes !== undefined ? { includes: format.includes } : {}),
    }));
  }

  if (dto.idealClients !== undefined) {
    data.idealClients = dto.idealClients;
  }

  if (dto.outcomes !== undefined) {
    data.outcomes = dto.outcomes;
  }

  if (dto.seo !== undefined) {
    data.seoTitle = dto.seo.title;
    data.seoDescription = dto.seo.description;
  }

  return data;
}
