import { config } from 'dotenv';
import { resolve } from 'node:path';

import { createPrismaClient } from '../../src/client.js';
import { serviceSeeds } from './services.js';

config({
  path: resolve(import.meta.dirname, '../../../../.env'),
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not configured.');
}

const prisma = createPrismaClient(databaseUrl);

async function seedServices() {
  let created = 0;
  let skipped = 0;

  for (const service of serviceSeeds) {
    const existingService = await prisma.service.findUnique({
      where: {
        slug: service.slug,
      },
      select: {
        id: true,
      },
    });

    if (existingService) {
      console.log(`Skipped: ${service.title}`);
      skipped++;
      continue;
    }

    await prisma.service.create({
      data: {
        slug: service.slug,
        title: service.title,
        shortTitle: service.shortTitle,
        tagline: service.tagline,
        audience: service.audience,
        icon: service.icon,
        order: service.order,
        isPublished: true,

        summary: service.summary,
        fit: service.fit,

        imageUrl: service.image?.src ?? null,
        imageAlt: service.image?.alt ?? null,
        imageWidth: service.image?.width ?? null,
        imageHeight: service.image?.height ?? null,

        needs: service.needs,
        approach: service.approach,

        offeringsHeading: service.offerings.heading,
        offerings: service.offerings.items,

        formats: service.formats,
        idealClients: service.idealClients,
        outcomes: service.outcomes,

        seoTitle: service.seo.title,
        seoDescription: service.seo.description,
      },
    });

    console.log(`Created: ${service.title}`);
    created++;
  }

  console.log(`Service seeding complete: ${created} created, ${skipped} skipped.`);
}

async function main() {
  await prisma.$connect();

  const result = await prisma.$queryRaw<{ database: string }[]>`
    SELECT current_database() AS database
  `;

  console.log(`Connected to database: ${result[0]?.database}`);

  await seedServices();
}

main()
  .catch((error: unknown) => {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
