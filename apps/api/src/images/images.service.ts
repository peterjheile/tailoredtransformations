import {
  BadRequestException,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import sharp from 'sharp';
import {
  ALLOWED_IMAGE_FORMATS,
  IMAGE_CONTENT_TYPE,
  IMAGE_QUALITY,
  MAX_IMAGE_HEIGHT,
  MAX_IMAGE_PIXELS,
  MAX_IMAGE_SIZE,
  MAX_IMAGE_WIDTH,
} from './images.constants.js';
import type { ProcessedImage } from './images.types.js';

@Injectable()
export class ImagesService {
  async processImage(buffer: Buffer): Promise<ProcessedImage> {
    if (buffer.length === 0) {
      throw new BadRequestException('Image file is empty.');
    }

    if (buffer.length > MAX_IMAGE_SIZE) {
      throw new PayloadTooLargeException('Image must not exceed 10 MiB.');
    }

    try {
      const image = sharp(buffer, {
        limitInputPixels: MAX_IMAGE_PIXELS,
        failOn: 'warning',
      });

      const metadata = await image.metadata();

      if (!metadata.format || !ALLOWED_IMAGE_FORMATS.has(metadata.format)) {
        throw new BadRequestException(
          'Only JPEG, PNG, and WebP images are supported.',
        );
      }

      if (!metadata.width || !metadata.height) {
        throw new BadRequestException(
          'Image dimensions could not be determined.',
        );
      }

      if (metadata.width * metadata.height > MAX_IMAGE_PIXELS) {
        throw new BadRequestException(
          'Image exceeds the maximum supported pixel count.',
        );
      }

      if ((metadata.pages ?? 1) > 1) {
        throw new BadRequestException('Animated images are not supported.');
      }

      const { data, info } = await image
        .autoOrient()
        .resize({
          width: MAX_IMAGE_WIDTH,
          height: MAX_IMAGE_HEIGHT,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: IMAGE_QUALITY,
        })
        .toBuffer({
          resolveWithObject: true,
        });

      return {
        buffer: data,
        width: info.width,
        height: info.height,
        size: data.length,
        contentType: IMAGE_CONTENT_TYPE,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        'The uploaded image is invalid or could not be processed.',
      );
    }
  }
}
