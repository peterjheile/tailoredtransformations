import type { MetadataRoute } from 'next';

import { site } from '@/content/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/api/',
        '/sign-in',
        '/forgot-password',
        '/reset-password',
        '/two-factor',
      ],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
