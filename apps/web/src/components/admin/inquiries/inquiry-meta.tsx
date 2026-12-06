import { MailIcon, PhoneIcon } from 'lucide-react';
import type { AdminInquiry, InquiryContactMethod, InquiryStatus } from '@/lib/types/admin-inquiry';

export const NO_SERVICE = 'none';

export const contactMethodLabels: Record<InquiryContactMethod, string> = {
  email: 'Email',
  phone: 'Phone',
};

/** "Email" / "Phone" with its icon. */
export function ContactMethod({ method }: { method: InquiryContactMethod }) {
  const MethodIcon = method === 'phone' ? PhoneIcon : MailIcon;
  return (
    <span className="inline-flex items-center gap-1.5">
      <MethodIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {contactMethodLabels[method]}
    </span>
  );
}

export function serviceLabel(inquiry: Pick<AdminInquiry, 'serviceTitle'>) {
  return inquiry.serviceTitle ?? 'Not sure yet';
}

export function countByStatus(inquiries: AdminInquiry[]): Record<InquiryStatus | 'all', number> {
  const counts = { all: inquiries.length, new: 0, read: 0, archived: 0 };
  for (const inquiry of inquiries) counts[inquiry.status] += 1;
  return counts;
}

/** Services mentioned in the inquiries, for the filter (keeps titles of services deleted since). */
export function serviceOptions(inquiries: AdminInquiry[]) {
  const options = new Map<string, string>();
  let hasNone = false;
  for (const inquiry of inquiries) {
    if (inquiry.service) options.set(inquiry.service, inquiry.serviceTitle ?? inquiry.service);
    else hasNone = true;
  }
  const list = [...options]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return hasNone ? [...list, { value: NO_SERVICE, label: 'Not sure yet' }] : list;
}
