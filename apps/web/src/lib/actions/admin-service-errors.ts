import 'server-only';

import { AdminServicesApiError } from '@/lib/api/admin-services';
import type { ActionFailure } from '@/lib/types/action-result';

export function handleAdminServiceError(error: unknown): ActionFailure {
  if (error instanceof AdminServicesApiError) {
    switch (error.status) {
      case 400:
        return {
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Please check the submitted service information and image.',
        };

      case 401:
        return {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Your session has expired. Please sign in again.',
        };

      case 403:
        return {
          success: false,
          code: 'FORBIDDEN',
          message: 'You do not have permission to perform this action.',
        };

      case 404:
        return {
          success: false,
          code: 'NOT_FOUND',
          message: 'This service could not be found.',
        };

      case 409:
        return {
          success: false,
          code: 'CONFLICT',
          message: 'The operation conflicts with existing service data. Refresh and try again.',
        };

      case 413:
        return {
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'The selected image must not exceed 10 MiB.',
        };

      case 415:
        return {
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'The submitted request format is not supported.',
        };

      case 503:
        return {
          success: false,
          code: 'UNAVAILABLE',
          message: 'The service is temporarily unavailable. Please try again.',
        };
    }
  }

  console.error(
    '[admin-services] Service API operation failed.',
    error instanceof AdminServicesApiError ? error.status : 'Unexpected error',
  );

  return {
    success: false,
    code: 'UNAVAILABLE',
    message: 'Something went wrong. Please try again.',
  };
}
