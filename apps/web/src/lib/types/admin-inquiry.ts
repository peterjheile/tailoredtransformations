/**
 * Admin view of a contact-form inquiry.
 *
 * Mirrors what the contact form already sends (InquiryPayload in
 * src/lib/inquiries.ts) plus the fields the backend adds when it stores it
 * (id, status, timestamps). Adjust to match the NestJS response once the
 * inquiries model exists; the admin screens only read these fields.
 */

export type InquiryStatus = 'new' | 'read' | 'archived';

export type InquiryContactMethod = 'email' | 'phone';

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  /** Service slug, or null for "Not sure yet" / nothing picked. */
  service: string | null;
  /** The service's title when the inquiry was sent (kept even if the service is renamed or deleted). */
  serviceTitle: string | null;
  message: string;
  preferredContact: InquiryContactMethod;
  status: InquiryStatus;
  /** ISO time the visitor agreed to the privacy notice. */
  consentAt: string;
  /** ISO time the inquiry was received. */
  createdAt: string;
  updatedAt: string;
};

export type UpdateInquiryStatusInput = {
  status: InquiryStatus;
};
