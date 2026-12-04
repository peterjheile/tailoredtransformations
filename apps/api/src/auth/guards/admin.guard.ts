import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';

interface AuthenticatedRequest {
  user?: {
    id: string;
    role?: string;
    twoFactorEnabled?: boolean | null;
  };
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Authentication is required.');
    }

    if (user.role !== 'admin') {
      throw new ForbiddenException('Administrator permissions are required.');
    }

    if (user.twoFactorEnabled !== true) {
      throw new ForbiddenException({
        code: 'TWO_FACTOR_REQUIRED',
        message: 'Two-factor authentication is required.',
      });
    }

    return true;
  }
}
