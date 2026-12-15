import { timingSafeEqual } from 'node:crypto';

export function createApiKeyBuffer(key: string, variableName: string): Buffer {
  if (!/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error(`${variableName} must be a 64-character hex string.`);
  }

  return Buffer.from(key, 'utf8');
}

export function matchesApiKey(
  providedKey: unknown,
  expectedKey: Buffer,
): boolean {
  if (typeof providedKey !== 'string') {
    return false;
  }

  const provided = Buffer.from(providedKey, 'utf8');

  return (
    provided.length === expectedKey.length &&
    timingSafeEqual(provided, expectedKey)
  );
}
