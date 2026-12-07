import {
  BadRequestException,
  Injectable,
  UnsupportedMediaTypeException,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import type { Observable } from 'rxjs';

@Injectable()
export class MultipartJsonInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();

    if (request.is('application/json')) {
      return next.handle();
    }

    if (!request.is('multipart/form-data')) {
      throw new UnsupportedMediaTypeException(
        'Expected application/json or multipart/form-data.',
      );
    }

    const body: unknown = request.body;

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      !('data' in body) ||
      typeof body.data !== 'string'
    ) {
      throw new BadRequestException(
        'Multipart requests must contain a single JSON data field.',
      );
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(body.data);
    } catch {
      throw new BadRequestException('The data field contains invalid JSON.');
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new BadRequestException(
        'The data field must contain a JSON object.',
      );
    }

    request.body = parsed;

    return next.handle();
  }
}
