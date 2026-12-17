import 'server-only';

import { getApiUrl, getClientIp } from './api/server';
import { NOT_SURE } from '@/content/contact';
import {
  inquiryFieldNames,
  type Inquiry,
  type InquiryErrors,
  type InquiryField,
} from './inquiry-schema';

export type InquiryPayload = {
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  service: string | null;
  message: string;
  preferredContact: 'email' | 'phone';
  consent: true;
};

export type SendInquiryResult =
  | { ok: true }
  | { ok: false; reason: 'invalid'; errors: InquiryErrors }
  | { ok: false; reason: 'rate-limited' }
  | { ok: false; reason: 'unavailable' };

export async function sendInquiry(inquiry: Inquiry): Promise<SendInquiryResult> {
  const apiKey = process.env.CONTACT_API_KEY;

  if (!apiKey || !/^[a-f0-9]{64}$/i.test(apiKey)) {
    console.error('[contact] CONTACT_API_KEY is missing or invalid.');

    return {
      ok: false,
      reason: 'unavailable',
    };
  }

  const payload: InquiryPayload = {
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone || null,
    organization: inquiry.organization || null,
    service: inquiry.service && inquiry.service !== NOT_SURE ? inquiry.service : null,
    message: inquiry.message,
    preferredContact: inquiry.contactMethod,
    consent: true,
  };

  try {
    const clientIp = await getClientIp();

    if (!clientIp) {
      console.error('[contact] Trusted client IP is unavailable.');

      return {
        ok: false,
        reason: 'unavailable',
      };
    }

    const response = await fetch(getApiUrl('inquiries'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-api-key': apiKey,
        'x-real-ip': clientIp,
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });

    if (response.ok) {
      return { ok: true };
    }

    if (response.status === 429) {
      return {
        ok: false,
        reason: 'rate-limited',
      };
    }

    if (response.status === 400 || response.status === 422) {
      const body = (await response.json().catch(() => null)) as {
        errors?: Record<string, string | string[]>;
      } | null;

      const errors: InquiryErrors = {};

      for (const [field, value] of Object.entries(body?.errors ?? {})) {
        const fieldName = field === 'preferredContact' ? 'contactMethod' : field;

        if ((inquiryFieldNames as readonly string[]).includes(fieldName)) {
          const message = Array.isArray(value) ? value[0] : value;

          if (typeof message === 'string') {
            errors[fieldName as InquiryField] = message;
          }
        }
      }

      if (Object.keys(errors).length > 0) {
        return {
          ok: false,
          reason: 'invalid',
          errors,
        };
      }
    }

    console.error(`[contact] Inquiry API returned HTTP ${response.status}.`);

    return {
      ok: false,
      reason: 'unavailable',
    };
  } catch {
    console.error('[contact] Inquiry API request failed.');

    return {
      ok: false,
      reason: 'unavailable',
    };
  }
}
