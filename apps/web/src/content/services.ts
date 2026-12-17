import { cacheLife, cacheTag } from 'next/cache';

import { fetchServices } from '@/lib/api/services';

import { site } from './site';
import type { Service } from './types';

import { connection } from 'next/server';
import { cache } from 'react';

/** All published services, in display order. */
/** Cached collection of published services, in display order. */
async function getCachedServices(): Promise<Service[]> {
  'use cache';

  cacheTag('services');
  cacheLife('max');

  return fetchServices();
}

/** Retrieve published services at runtime. */
export const getServices = cache(async (): Promise<Service[]> => {
  await connection();

  return getCachedServices();
});

/** One published service by slug, or null. */
export async function getService(slug: string): Promise<Service | null> {
  const services = await getServices();

  return services.find((service) => service.slug === slug) ?? null;
}

/** Two-digit display number from the order: 1 -> "01". */
export function serviceNumber(service: Pick<Service, 'order'>) {
  return String(service.order).padStart(2, '0');
}

export function serviceHref(service: Pick<Service, 'slug'>) {
  return `/services/${service.slug}`;
}

/**
 * Consultation link that names the service, so the contact form can
 * preselect "Service of interest" (the contact page reads ?service=).
 */
export function consultHref(service: Pick<Service, 'slug'>) {
  return `${site.primaryCta.href}?service=${encodeURIComponent(service.slug)}`;
}
