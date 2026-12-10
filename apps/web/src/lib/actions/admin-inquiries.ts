'use server';

import { requireAdmin } from '@/lib/auth-server';
import { updateAdminInquiryStatus, deleteAdminInquiry } from '@/lib/api/admin-inquiries';

import { handleAdminInquiryError } from './admin-inquiry-errors';

import type { ActionResult } from '@/lib/types/action-result';
import type { AdminInquiry, InquiryStatus } from '@/lib/types/admin-inquiry';

/** Execute an authorized inquiry mutation. */
async function executeInquiryMutation<T>(mutation: () => Promise<T>): Promise<ActionResult<T>> {
  await requireAdmin();

  let data: T;

  try {
    data = await mutation();
  } catch (error) {
    return handleAdminInquiryError(error);
  }

  return {
    success: true,
    data,
  };
}

/** Change an inquiry's status. */
export async function setInquiryStatusAction(
  id: string,
  status: InquiryStatus,
): Promise<ActionResult<AdminInquiry>> {
  return executeInquiryMutation(() => updateAdminInquiryStatus(id, { status }));
}

/** Permanently delete an inquiry. */
export async function deleteInquiryAction(id: string): Promise<ActionResult<null>> {
  return executeInquiryMutation(async () => {
    await deleteAdminInquiry(id);

    return null;
  });
}
