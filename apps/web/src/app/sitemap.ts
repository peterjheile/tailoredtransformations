import type { MetadataRoute } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

import { getServices, serviceHref } from '@/content/services';
import { site } from '@/content/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache';

  cacheLife('max');
  cacheTag('services');

  const services = await getServices();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: site.url,
    },
    {
      url: `${site.url}/about`,
    },
    {
      url: `${site.url}/services`,
    },
    {
      url: `${site.url}/contact`,
    },
    {
      url: `${site.url}/privacy-policy`,
    },
  ];

  const servicePages: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${site.url}${serviceHref(service)}`,
  }));

  return [...staticPages, ...servicePages];
}
