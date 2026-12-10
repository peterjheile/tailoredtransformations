import type { NextConfig } from 'next';

const storagePublicUrl = process.env.STORAGE_PUBLIC_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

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

  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:4000/api/:path*',
      },
    ];
  },
};

export default nextConfig;
