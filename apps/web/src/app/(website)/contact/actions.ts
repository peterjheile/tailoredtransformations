'use server';

import { headers } from 'next/headers';
import { NOT_SURE } from '@/content/contact';
import { getServices } from '@/content/services';
import { sendInquiry } from '@/lib/inquiries';
import {
  HONEYPOT_FIELD,
  readInquiryForm,
  STARTED_AT_FIELD,
  validateInquiry,
  type InquiryState,
} from '@/lib/inquiry-schema';

/** Faster than this from page load to submit is a script, not a person. */
const MIN_FILL_MS = 3000;

/**
 * Contact form submission. Validates again on the server (the browser check
 * is only a courtesy), drops obvious spam quietly, then hands the inquiry to
 * `sendInquiry` (src/lib/inquiries.ts), the only part that knows about the backend.
 */
export async function submitInquiry(
  _previous: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  const values = readInquiryForm(formData);

  // Spam: a filled honeypot or an instant submission gets a normal-looking
  // "thank you" so bots learn nothing, and nothing is sent.
  const honeypot = formData.get(HONEYPOT_FIELD);
  const startedAt = Number(formData.get(STARTED_AT_FIELD));
  const tooFast =
    Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < MIN_FILL_MS;
  if ((typeof honeypot === 'string' && honeypot.trim() !== '') || tooFast) {
    return { status: 'success', name: values.name.trim(), email: values.email.trim() };
  }

  const services = await getServices();
  const result = validateInquiry(
    values,
    services.map((s) => s.slug),
  );
  if (!result.success) return { status: 'invalid', errors: result.errors, values };

  const inquiry = result.data;
  const service =
    inquiry.service && inquiry.service !== NOT_SURE
      ? services.find((s) => s.slug === inquiry.service)
      : null;
  const h = await headers();

  const sent = await sendInquiry(inquiry, {
    serviceTitle: service?.title ?? null,
    clientIp: h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip'),
    userAgent: h.get('user-agent'),
    referrer: h.get('referer'),
  });

  if (sent.ok) return { status: 'success', name: inquiry.name, email: inquiry.email };
  if (sent.reason === 'invalid') return { status: 'invalid', errors: sent.errors, values };
  return { status: sent.reason, values };
}
