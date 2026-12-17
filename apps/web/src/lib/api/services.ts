import 'server-only';

import type { Service } from '@/content/types';

import { getApiUrl } from './server';

const SERVICES_TIMEOUT_MS = 15_000;

export async function fetchServices(): Promise<Service[]> {
  const response = await fetch(getApiUrl('services'), {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(SERVICES_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch services: HTTP ${response.status}`);
  }

  return response.json() as Promise<Service[]>;
}

export async function fetchService(slug: string): Promise<Service | null> {
  const response = await fetch(getApiUrl(`services/${encodeURIComponent(slug)}`), {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(SERVICES_TIMEOUT_MS),
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch service: HTTP ${response.status}`);
  }

  return response.json() as Promise<Service>;
}
