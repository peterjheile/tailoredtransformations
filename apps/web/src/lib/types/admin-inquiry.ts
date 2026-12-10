/** Administrator representation of a stored contact-form inquiry. */

export type InquiryStatus = 'new' | 'read' | 'archived';

export type InquiryContactMethod = 'email' | 'phone';

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;

  /** Service slug at the time of submission. */
  service: string | null;

  /** Historical service title, preserved if renamed or deleted. */
  serviceTitle: string | null;

  message: string;
  preferredContact: InquiryContactMethod;
  status: InquiryStatus;

  /** ISO timestamp of the visitor's privacy acknowledgment. */
  consentAt: string;

  /** ISO timestamp of inquiry creation. */
  createdAt: string;

  /** ISO timestamp of the last database update. */
  updatedAt: string;
};

export type UpdateInquiryStatusInput = {
  status: InquiryStatus;
};
