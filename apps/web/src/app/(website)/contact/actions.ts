'use server';

import { fetchServices } from '@/lib/api/services';
import { sendInquiry } from '@/lib/inquiries';
import {
  HONEYPOT_FIELD,
  readInquiryForm,
  STARTED_AT_FIELD,
  validateInquiry,
  type InquiryState,
} from '@/lib/inquiry-schema';

const MIN_FILL_MS = 3000;

export async function submitInquiry(
  _previous: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  const values = readInquiryForm(formData);

  // Reject obvious spam without revealing our detection rules.
  const honeypot = formData.get(HONEYPOT_FIELD);
  const startedAt = Number(formData.get(STARTED_AT_FIELD));

  const tooFast =
    Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < MIN_FILL_MS;

  if ((typeof honeypot === 'string' && honeypot.trim() !== '') || tooFast) {
    return {
      status: 'success',
      name: values.name.trim(),
      email: values.email.trim(),
    };
  }

  // Retrieve current published services for validation.
  const services = await fetchServices().catch(() => null);

  if (services === null) {
    return {
      status: 'unavailable',
      values,
    };
  }

  const result = validateInquiry(
    values,
    services.map((service) => service.slug),
  );

  if (!result.success) {
    return {
      status: 'invalid',
      errors: result.errors,
      values,
    };
  }

  const inquiry = result.data;
  const sent = await sendInquiry(inquiry);

  if (sent.ok) {
    return {
      status: 'success',
      name: inquiry.name,
      email: inquiry.email,
    };
  }

  if (sent.reason === 'invalid') {
    return {
      status: 'invalid',
      errors: sent.errors,
      values,
    };
  }

  return {
    status: sent.reason,
    values,
  };
}
