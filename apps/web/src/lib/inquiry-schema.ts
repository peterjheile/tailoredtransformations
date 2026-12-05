import { z } from 'zod';
import { contactPage, fill, NOT_SURE } from '@/content/contact';

/**
 * The contact form's rules, shared by the browser (instant feedback) and the
 * server action (the check that counts). Keep the NestJS DTO in step with it.
 */

export const inquiryLimits = {
  name: 100,
  email: 254,
  phone: 30,
  organization: 120,
  messageMin: 20,
  messageMax: 4000,
} as const;

/** Hidden spam-trap field. People never see it; bots fill it in. */
export const HONEYPOT_FIELD = 'website';
/** Hidden field set when the form appears; a submission seconds later is a bot. */
export const STARTED_AT_FIELD = 'startedAt';

export const inquiryFieldNames = [
  'name',
  'email',
  'phone',
  'organization',
  'service',
  'message',
  'contactMethod',
  'consent',
] as const;
export type InquiryField = (typeof inquiryFieldNames)[number];

/** What the form holds, as strings (consent is "on" or ""). */
export type InquiryValues = Record<InquiryField, string>;
export type InquiryErrors = Partial<Record<InquiryField, string>>;

export const emptyInquiry: InquiryValues = {
  name: '',
  email: '',
  phone: '',
  organization: '',
  service: '',
  message: '',
  contactMethod: 'email',
  consent: '',
};

const e = contactPage.form.errors;

/**
 * Builds the schema for the current list of services, so a service the admin
 * adds later is accepted without code changes.
 */
export function createInquirySchema(serviceSlugs: readonly string[]) {
  return z
    .object({
      name: z.string().trim().min(1, e.nameRequired).max(inquiryLimits.name, e.nameTooLong),
      email: z
        .string()
        .trim()
        .min(1, e.emailRequired)
        .max(inquiryLimits.email, e.emailInvalid)
        .pipe(z.email(e.emailInvalid)),
      phone: z
        .string()
        .trim()
        .max(inquiryLimits.phone, e.phoneInvalid)
        .refine(
          (v) => v === '' || (/^[+()\d\s.\-]+$/.test(v) && v.replace(/\D/g, '').length >= 7),
          e.phoneInvalid,
        ),
      organization: z.string().trim().max(inquiryLimits.organization, e.organizationTooLong),
      service: z
        .string()
        .refine((v) => v === '' || v === NOT_SURE || serviceSlugs.includes(v), e.serviceInvalid),
      message: z
        .string()
        .trim()
        .min(1, e.messageRequired)
        .min(inquiryLimits.messageMin, fill(e.messageTooShort, { min: inquiryLimits.messageMin }))
        .max(inquiryLimits.messageMax, fill(e.messageTooLong, { max: inquiryLimits.messageMax })),
      contactMethod: z.enum(['email', 'phone']),
      consent: z.literal('on', e.consentRequired),
    })
    .superRefine((data, ctx) => {
      if (data.contactMethod === 'phone' && data.phone === '') {
        ctx.addIssue({ code: 'custom', path: ['phone'], message: e.phoneNeeded });
      }
    });
}

export type Inquiry = z.output<ReturnType<typeof createInquirySchema>>;

/** Reads the form's fields out of FormData as plain strings. */
export function readInquiryForm(formData: FormData): InquiryValues {
  const values = { ...emptyInquiry };
  for (const field of inquiryFieldNames) {
    const value = formData.get(field);
    if (typeof value === 'string') values[field] = value;
  }
  return values;
}

/** Runs the schema and returns the first message for each field that fails. */
export function validateInquiry(values: InquiryValues, serviceSlugs: readonly string[]) {
  const result = createInquirySchema(serviceSlugs).safeParse(values);
  if (result.success) return { success: true as const, data: result.data };
  const errors: InquiryErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as InquiryField;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { success: false as const, errors };
}

/** What the server action hands back to the form. */
export type InquiryState =
  | { status: 'idle' }
  | { status: 'success'; name: string; email: string }
  | { status: 'invalid'; errors: InquiryErrors; values: InquiryValues }
  | { status: 'rate-limited' | 'unavailable'; values: InquiryValues };

export type InquiryAction = (previous: InquiryState, formData: FormData) => Promise<InquiryState>;
