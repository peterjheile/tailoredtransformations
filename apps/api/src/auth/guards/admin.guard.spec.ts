import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { describe, it, expect, beforeEach } from 'vitest';
import { AdminGuard } from './admin.guard.js';

describe('AdminGuard', () => {
  let guard: AdminGuard;

  beforeEach(() => {
    guard = new AdminGuard();
  });

  function createContext(user?: {
    id: string;
    role?: string;
    twoFactorEnabled?: boolean | null;
  }): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as ExecutionContext;
  }

  it('should reject unauthenticated requests', () => {
    expect(() => guard.canActivate(createContext())).toThrow(
      UnauthorizedException,
    );
  });

  it('should reject regular users', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          id: '1',
          role: 'user',
          twoFactorEnabled: true,
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it('should reject administrators without 2FA', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          id: '1',
          role: 'admin',
          twoFactorEnabled: false,
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it('should reject administrators with missing 2FA status', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          id: '1',
          role: 'admin',
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it('should allow administrators with 2FA enabled', () => {
    expect(
      guard.canActivate(
        createContext({
          id: '1',
          role: 'admin',
          twoFactorEnabled: true,
        }),
      ),
    ).toBe(true);
  });
});
