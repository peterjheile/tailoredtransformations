import 'server-only';

import { AdminInquiriesApiError } from '@/lib/api/admin-inquiries';
import type { ActionFailure } from '@/lib/types/action-result';

export function handleAdminInquiryError(error: unknown): ActionFailure {
  if (error instanceof AdminInquiriesApiError) {
    switch (error.status) {
      case 400:
        return {
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Please check the submitted inquiry information.',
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
          message: 'This inquiry could not be found.',
        };

      case 409:
        return {
          success: false,
          code: 'CONFLICT',
          message: 'The inquiry has conflicting data. Refresh and try again.',
        };

      case 503:
        return {
          success: false,
          code: 'UNAVAILABLE',
          message: 'The inquiry system is temporarily unavailable. Please try again.',
        };
    }
  }

  console.error(
    '[admin-inquiries] Inquiry API operation failed.',
    error instanceof AdminInquiriesApiError ? error.status : 'Unexpected error',
  );

  return {
    success: false,
    code: 'UNAVAILABLE',
    message: 'Something went wrong. Please try again.',
  };
}
