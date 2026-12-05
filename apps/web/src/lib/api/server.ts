import 'server-only';

import { headers } from 'next/headers';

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

/** Forward the current user's session to the internal API. */
export async function authenticatedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookie = await getRequestCookie();

  const requestHeaders = new Headers(init.headers);

  requestHeaders.delete('cookie');

  if (cookie) {
    requestHeaders.set('cookie', cookie);
  }

  return fetch(getApiUrl(path), {
    ...init,
    headers: requestHeaders,
    cache: 'no-store',
    redirect: 'error',
  });
}
