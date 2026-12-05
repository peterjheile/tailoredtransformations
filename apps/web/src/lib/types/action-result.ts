export type ActionErrorCode =
  'VALIDATION_ERROR' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'CONFLICT' | 'UNAVAILABLE';

export type ActionFailure = {
  success: false;
  code: ActionErrorCode;
  message: string;
};

export type ActionResult<T = void> =
  | {
      success: true;
      data: T;
    }
  | ActionFailure;
