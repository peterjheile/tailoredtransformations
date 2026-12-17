import 'server-only';

import { isIP } from 'node:net';
import { headers } from 'next/headers';

const READ_TIMEOUT_MS = 15_000;
const MUTATION_TIMEOUT_MS = 60_000;

export function getApiBaseUrl(): string {
  const url = process.env.INTERNAL_API_URL;

  if (!url) {
    throw new Error('INTERNAL_API_URL is not configured.');
  }

  return url.replace(/\/+$/, '');
}

export function getApiUrl(path: string): string {
  const normalizedPath = path.replace(/^\/+/, '');

  return `${getApiBaseUrl()}/api/${normalizedPath}`;
}

export async function getRequestCookie(): Promise<string | null> {
  const requestHeaders = await headers();

  return requestHeaders.get('cookie');
}

/** Retrieve the client IP established by our trusted reverse proxy. */
export async function getClientIp(): Promise<string | null> {
  if (process.env.NODE_ENV === 'development') {
    return '127.0.0.1';
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get('x-real-ip')?.trim();

  if (!ip || isIP(ip) === 0) {
    return null;
  }

  return ip;
}

/** Forward the current user's session to the internal API. */
export async function authenticatedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const [cookie, clientIp] = await Promise.all([getRequestCookie(), getClientIp()]);

  const normalizedPath = path.replace(/^\/+/, '');
  const requestHeaders = new Headers(init.headers);

  requestHeaders.delete('cookie');
  requestHeaders.delete('x-real-ip');
  requestHeaders.delete('x-internal-api-key');

  if (cookie) {
    requestHeaders.set('cookie', cookie);
  }

  if (clientIp) {
    requestHeaders.set('x-real-ip', clientIp);
  }

  if (normalizedPath === 'admin' || normalizedPath.startsWith('admin/')) {
    const apiKey = process.env.INTERNAL_API_KEY;

    if (!apiKey || !/^[a-f0-9]{64}$/i.test(apiKey)) {
      throw new Error('INTERNAL_API_KEY is missing or invalid.');
    }

    requestHeaders.set('x-internal-api-key', apiKey);
  }

  const method = (init.method ?? 'GET').toUpperCase();

  const timeoutMs = method === 'GET' || method === 'HEAD' ? READ_TIMEOUT_MS : MUTATION_TIMEOUT_MS;

  return fetch(getApiUrl(normalizedPath), {
    ...init,
    headers: requestHeaders,
    cache: 'no-store',
    redirect: 'error',
    signal: init.signal ?? AbortSignal.timeout(timeoutMs),
  });
}
