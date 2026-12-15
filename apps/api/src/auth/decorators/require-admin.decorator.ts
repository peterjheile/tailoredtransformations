import { applyDecorators, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../guards/admin.guard.js';
import { InternalApiKeyGuard } from '../guards/internal-api-key.guard.js';

export function RequireAdmin() {
  return applyDecorators(UseGuards(InternalApiKeyGuard, AdminGuard));
}
