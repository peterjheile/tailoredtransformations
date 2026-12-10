import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

@Injectable()
export class InquiryApiKeyGuard implements CanActivate {
  private readonly apiKey: Buffer;

  constructor(configService: ConfigService) {
    const key = configService.getOrThrow<string>('CONTACT_API_KEY');

    if (!/^[a-f0-9]{64}$/i.test(key)) {
      throw new Error('CONTACT_API_KEY must be a 64-character hex string.');
    }

    this.apiKey = Buffer.from(key, 'utf8');
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    const providedKey = request.headers['x-api-key'];

    if (typeof providedKey !== 'string') {
      throw new UnauthorizedException('Invalid API key.');
    }

    const provided = Buffer.from(providedKey, 'utf8');

    if (
      provided.length !== this.apiKey.length ||
      !timingSafeEqual(provided, this.apiKey)
    ) {
      throw new UnauthorizedException('Invalid API key.');
    }

    return true;
  }
}
