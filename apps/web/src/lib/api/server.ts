import 'server-only';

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
