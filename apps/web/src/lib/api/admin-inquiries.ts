import 'server-only';

import { cache } from 'react';
import { authenticatedFetch } from './server';
import type { AdminInquiry, UpdateInquiryStatusInput } from '@/lib/types/admin-inquiry';

const INQUIRIES_PATH = 'admin/inquiries';

export class AdminInquiriesApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AdminInquiriesApiError';
  }
}

/** Convert unsuccessful API responses into a consistent error. */
async function ensureSuccess(response: Response): Promise<void> {
  if (response.ok) {
    return;
  }

  const body = (await response.json().catch(() => null)) as {
    message?: string | string[];
  } | null;

  const message = Array.isArray(body?.message)
    ? body.message.join('; ')
    : typeof body?.message === 'string'
      ? body.message
      : 'The inquiries API request failed.';

  throw new AdminInquiriesApiError(response.status, message);
}

/** Retrieve all inquiries, newest first. */
export const fetchAdminInquiries = cache(async (): Promise<AdminInquiry[]> => {
  const response = await authenticatedFetch(INQUIRIES_PATH);

  await ensureSuccess(response);

  return response.json();
});

/** Retrieve an individual inquiry by its database ID. */
export async function fetchAdminInquiry(id: string): Promise<AdminInquiry | null> {
  const response = await authenticatedFetch(`${INQUIRIES_PATH}/${encodeURIComponent(id)}`);

  if (response.status === 404) {
    return null;
  }

  await ensureSuccess(response);

  return response.json();
}

/** Update an inquiry's status. */
export async function updateAdminInquiryStatus(
  id: string,
  data: UpdateInquiryStatusInput,
): Promise<AdminInquiry> {
  const response = await authenticatedFetch(`${INQUIRIES_PATH}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  await ensureSuccess(response);

  return response.json();
}

/** Permanently delete an inquiry. */
export async function deleteAdminInquiry(id: string): Promise<void> {
  const response = await authenticatedFetch(`${INQUIRIES_PATH}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  await ensureSuccess(response);
}
