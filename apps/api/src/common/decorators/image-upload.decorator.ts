import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { MAX_IMAGE_SIZE } from '../../images/images.constants.js';
import { MultipartJsonInterceptor } from '../interceptors/multipart-json.interceptor.js';

export function ImageUpload() {
  return applyDecorators(
    UseInterceptors(
      FileInterceptor('image', {
        limits: {
          fileSize: MAX_IMAGE_SIZE,
          files: 1,
          fields: 1,
          fieldSize: 256 * 1024,
          fieldNameSize: 100,
          parts: 3,
        },
      }),
      MultipartJsonInterceptor,
    ),
  );
}
