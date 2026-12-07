export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
export const MAX_IMAGE_PIXELS = 40_000_000;

export const MAX_IMAGE_WIDTH = 1920;
export const MAX_IMAGE_HEIGHT = 1920;

export const IMAGE_QUALITY = 82;
export const IMAGE_CONTENT_TYPE = 'image/webp';

export const ALLOWED_IMAGE_FORMATS: ReadonlySet<string> = new Set([
  'jpeg',
  'png',
  'webp',
]);
