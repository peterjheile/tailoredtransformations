import { cacheLife } from 'next/cache';

export async function FullYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}
