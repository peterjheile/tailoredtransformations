import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const storagePublicUrl = process.env.STORAGE_PUBLIC_URL;

export default function config(phase: string): NextConfig {
  const isDevelopment = phase === PHASE_DEVELOPMENT_SERVER;

  const storageOrigin = storagePublicUrl ? new URL(storagePublicUrl).origin : undefined;

  const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    ["img-src 'self' data: blob:", storageOrigin].filter(Boolean).join(' '),
    "font-src 'self' data:",
    `connect-src 'self'${isDevelopment ? ' ws://localhost:3000' : ''}`,
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  return {
    cacheComponents: true,
    partialPrefetching: true,
    poweredByHeader: false,

    experimental: {
      serverActions: {
        bodySizeLimit: '12mb',
      },
    },

    images: {
      remotePatterns: storagePublicUrl
        ? [new URL(`${storagePublicUrl.replace(/\/+$/, '')}/services/**`)]
        : [],
      qualities: [75, 90],
    },

    turbopack: {
      rules: {
        '*.css': {
          loaders: ['@tailwindcss/turbopack'],
          as: '*.css',
        },
      },
    },

    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            {
              key: 'X-Content-Type-Options',
              value: 'nosniff',
            },
            {
              key: 'X-Frame-Options',
              value: 'DENY',
            },
            {
              key: 'Referrer-Policy',
              value: 'strict-origin-when-cross-origin',
            },
            {
              key: 'Permissions-Policy',
              value: 'camera=(), microphone=(), geolocation=()',
            },
            {
              key: 'Content-Security-Policy',
              value: contentSecurityPolicy,
            },
          ],
        },
      ];
    },

    async rewrites() {
      if (!isDevelopment) {
        return [];
      }

      return [
        {
          source: '/api/auth/:path*',
          destination: 'http://localhost:4000/api/auth/:path*',
        },
      ];
    },
  };
}
