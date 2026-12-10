import type { Inquiry } from '@tailoredtransformations/database';

export interface AdminInquiryResponse {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  service: string | null;
  serviceTitle: string | null;
  message: string;
  preferredContact: 'email' | 'phone';
  status: 'new' | 'read' | 'archived';
  consentAt: string;
  createdAt: string;
  updatedAt: string;
}

const statusMap = {
  NEW: 'new',
  READ: 'read',
  ARCHIVED: 'archived',
} as const;

export function toAdminInquiryResponse(inquiry: Inquiry): AdminInquiryResponse {
  return {
    id: inquiry.id,
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    organization: inquiry.organization,
    service: inquiry.serviceSlug,
    serviceTitle: inquiry.serviceTitle,
    message: inquiry.message,
    preferredContact: inquiry.preferredContact === 'PHONE' ? 'phone' : 'email',
    status: statusMap[inquiry.status],
    consentAt: inquiry.consentAt.toISOString(),
    createdAt: inquiry.createdAt.toISOString(),
    updatedAt: inquiry.updatedAt.toISOString(),
  };
}
