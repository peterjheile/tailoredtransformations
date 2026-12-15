import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { isIP } from 'node:net';

const TEN_MINUTES = 10 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

const SHORT_LIMIT = 3;
const HOURLY_LIMIT = 10;
const GLOBAL_LIMIT = 50;

@Injectable()
export class InquiryRateLimitGuard implements CanActivate {
  private readonly submissions = new Map<string, number[]>();
  private globalSubmissions: number[] = [];

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const ip = request.headers['x-real-ip'];

    if (typeof ip !== 'string' || isIP(ip) === 0) {
      throw new ServiceUnavailableException(
        'Unable to process inquiries at this time.',
      );
    }

    const now = Date.now();

    this.cleanup(now);

    const recent = this.submissions.get(ip) ?? [];

    const shortWindow = recent.filter(
      (timestamp) => timestamp > now - TEN_MINUTES,
    );

    const retryAfter = Math.max(
      shortWindow.length >= SHORT_LIMIT
        ? shortWindow[0] + TEN_MINUTES - now
        : 0,

      recent.length >= HOURLY_LIMIT ? recent[0] + ONE_HOUR - now : 0,

      this.globalSubmissions.length >= GLOBAL_LIMIT
        ? this.globalSubmissions[0] + ONE_HOUR - now
        : 0,
    );

    if (retryAfter > 0) {
      response.setHeader('Retry-After', Math.ceil(retryAfter / 1000));

      throw new HttpException(
        'Too many inquiries. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    recent.push(now);

    this.submissions.set(ip, recent);
    this.globalSubmissions.push(now);

    return true;
  }

  private cleanup(now: number): void {
    const cutoff = now - ONE_HOUR;

    this.globalSubmissions = this.globalSubmissions.filter(
      (timestamp) => timestamp > cutoff,
    );

    for (const [ip, timestamps] of this.submissions) {
      const active = timestamps.filter((timestamp) => timestamp > cutoff);

      if (active.length === 0) {
        this.submissions.delete(ip);
      } else {
        this.submissions.set(ip, active);
      }
    }
  }
}
