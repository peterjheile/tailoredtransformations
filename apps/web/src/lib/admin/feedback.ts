import type { ActionErrorCode, ActionFailure } from '@/lib/types/action-result';

/** Plain-language fallback for each failure code, used when the API sends no message. */
const fallbackMessages: Record<ActionErrorCode, string> = {
  VALIDATION_ERROR: 'Some details need attention. Check the form and try again.',
  UNAUTHENTICATED: 'Your session has ended. Sign in again to continue.',
  FORBIDDEN: 'Your account is not allowed to make this change.',
  NOT_FOUND: 'This item no longer exists. It may have been deleted in another tab.',
  CONFLICT: 'This clashes with an existing item.',
  UNAVAILABLE: 'The server could not be reached. Try again in a moment.',
};

/** The message to show for a failed action: the API's own words when it sent some. */
export function failureMessage(failure: ActionFailure): string {
  return failure.message?.trim() || fallbackMessages[failure.code];
}

/** For a thrown error (network drop, server crash) rather than an ActionFailure. */
export const UNEXPECTED_ERROR = 'Something went wrong. Please try again.';
