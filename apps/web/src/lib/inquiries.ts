import 'server-only';
import {
  inquiryFieldNames,
  type Inquiry,
  type InquiryErrors,
  type InquiryField,
} from './inquiry-schema';

/**
 * THE ONE PLACE THE CONTACT FORM TALKS TO THE BACKEND.
 *
 * Posts a validated inquiry to the NestJS API, which stores it (admin
 * "Inquiries" list) and sends the notification email. Swap the body of
 * `sendInquiry` if the transport ever changes; nothing else needs to know.
 *
 * Env (server only, never NEXT_PUBLIC_):
 *   CONTACT_API_URL  full endpoint, e.g. https://api.example.com/inquiries
 *   CONTACT_API_KEY  optional shared secret, sent as `x-api-key`
 *
 * Expected endpoint: POST, JSON body = InquiryPayload.
 *   201/200            -> stored (any JSON body, ignored)
 *   400/422 { errors?: { [field]: string | string[] } } -> shown under the fields
 *   429                -> "too many messages" banner (rate limit, e.g. @nestjs/throttler keyed on clientIp)
 *   anything else      -> "didn't go through" banner
 */

export type InquiryPayload = {
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  /** Service slug, or null for "Not sure yet" / nothing picked. */
  service: string | null;
  /** The service's title at the time of sending, for the email and admin list. */
  serviceTitle: string | null;
  message: string;
  preferredContact: 'email' | 'phone';
  /** Privacy acknowledgment: always true here (the form refuses otherwise). */
  consent: true;
  /** ISO time the visitor agreed (= time of submission). */
  consentAt: string;
  meta: {
    /** Page the form was on. */
    page: string;
    clientIp: string | null;
    userAgent: string | null;
    referrer: string | null;
  };
};

export type SendInquiryResult =
  | { ok: true }
  | { ok: false; reason: 'invalid'; errors: InquiryErrors }
  | { ok: false; reason: 'rate-limited' }
  | { ok: false; reason: 'unavailable' };

export async function sendInquiry(
  inquiry: Inquiry,
  context: {
    serviceTitle: string | null;
    clientIp: string | null;
    userAgent: string | null;
    referrer: string | null;
  },
): Promise<SendInquiryResult> {
  const payload: InquiryPayload = {
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone || null,
    organization: inquiry.organization || null,
    service: context.serviceTitle ? inquiry.service : null,
    serviceTitle: context.serviceTitle,
    message: inquiry.message,
    preferredContact: inquiry.contactMethod,
    consent: true,
    consentAt: new Date().toISOString(),
    meta: {
      page: '/contact',
      clientIp: context.clientIp,
      userAgent: context.userAgent,
      referrer: context.referrer,
    },
  };

  const url = process.env.CONTACT_API_URL;
  if (!url) {
    if (process.env.NODE_ENV !== 'production') {
      // Local development without the API: pretend it worked so the UI can be tried.
      console.info('[contact] CONTACT_API_URL is not set. Inquiry NOT sent:', payload);
      return { ok: true };
    }
    console.error('[contact] CONTACT_API_URL is not set; inquiries cannot be delivered.');
    return { ok: false, reason: 'unavailable' };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        ...(process.env.CONTACT_API_KEY ? { 'x-api-key': process.env.CONTACT_API_KEY } : {}),
        ...(context.clientIp ? { 'x-forwarded-for': context.clientIp } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    if (res.ok) return { ok: true };
    if (res.status === 429) return { ok: false, reason: 'rate-limited' };
    if (res.status === 400 || res.status === 422) {
      const body = (await res.json().catch(() => null)) as {
        errors?: Record<string, string | string[]>;
      } | null;
      const errors: InquiryErrors = {};
      for (const [field, value] of Object.entries(body?.errors ?? {})) {
        if ((inquiryFieldNames as readonly string[]).includes(field)) {
          errors[field as InquiryField] = Array.isArray(value) ? value[0] : value;
        }
      }
      if (Object.keys(errors).length > 0) return { ok: false, reason: 'invalid', errors };
    }
    console.error(`[contact] Inquiry API answered ${res.status}`);
    return { ok: false, reason: 'unavailable' };
  } catch (error) {
    console.error('[contact] Inquiry API unreachable', error);
    return { ok: false, reason: 'unavailable' };
  }
}
