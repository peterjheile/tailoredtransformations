import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import {
  createApiKeyBuffer,
  matchesApiKey,
} from '../../common/utils/api-key.util.js';

@Injectable()
export class InternalApiKeyGuard implements CanActivate {
  private readonly apiKey: Buffer;

  constructor(configService: ConfigService) {
    this.apiKey = createApiKeyBuffer(
      configService.getOrThrow<string>('INTERNAL_API_KEY'),
      'INTERNAL_API_KEY',
    );
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (!matchesApiKey(request.headers['x-internal-api-key'], this.apiKey)) {
      throw new UnauthorizedException('Invalid internal API credentials.');
    }

    return true;
  }
}
