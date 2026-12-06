/**
 * ============================================================================
 *  TEMPORARY: SAMPLE INQUIRIES. DELETE THIS FILE WHEN THE BACKEND EXISTS.
 * ============================================================================
 *
 * Inquiry storage is not built yet. Everything the admin screens need about
 * inquiries comes from this one file, so swapping in real data is a matter of
 * changing imports:
 *
 *   fetchAdminInquiries, fetchAdminInquiry
 *     -> src/lib/api/admin-inquiries.ts   (server-only, authenticatedFetch,
 *        same shape as lib/api/admin-services.ts)
 *
 *   setInquiryStatusAction, deleteInquiryAction
 *     -> the inquiries server actions file ('use server', requireAdmin,
 *        ActionResult, same shape as the services actions)
 *
 *   INQUIRIES_ARE_SAMPLE_DATA
 *     -> remove it, and the <SampleDataNotice /> that reads it.
 *
 * Files that import from here (search for "temporary/admin-inquiries"):
 *   app/admin/(protected)/layout.tsx, page.tsx, inquiries/page.tsx, inquiries/[id]/page.tsx
 *   components/admin/inquiries/inquiries-view.tsx, inquiry-detail.tsx, delete-inquiry-dialog.tsx
 *   components/admin/inquiries/sample-data-notice.tsx
 *
 * The signatures below are the ones the screens expect. Keep them when you
 * write the real versions and nothing else has to change.
 *
 * Nothing here persists: status changes and deletes only last until the
 * page reloads.
 */

import type { ActionResult } from '@/lib/types/action-result';
import type { AdminInquiry, InquiryStatus } from '@/lib/types/admin-inquiry';

/** Shows the "sample data" notice on inquiry screens while true. */
export const INQUIRIES_ARE_SAMPLE_DATA = true;

const DAY = 24 * 60 * 60 * 1000;

/** Spreads the samples over the last few weeks so dates look realistic. */
function ago(days: number, hours = 0): string {
  return new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000).toISOString();
}

function sample(
  inquiry: Omit<AdminInquiry, 'consentAt' | 'updatedAt'> & { updatedAt?: string },
): AdminInquiry {
  return {
    ...inquiry,
    consentAt: inquiry.createdAt,
    updatedAt: inquiry.updatedAt ?? inquiry.createdAt,
  };
}

let sampleInquiries: AdminInquiry[] = [
  sample({
    id: 'inq_01',
    name: 'Dana Whitfield',
    email: 'dana.whitfield@example.com',
    phone: '(555) 010-2231',
    organization: 'Northline Therapeutics',
    service: 'life-sciences-advising',
    serviceTitle: 'Life Sciences Specialty Advising',
    message:
      'We are a 60-person biotech heading into our first Phase II trial and our operating model has not kept up. Clinical, regulatory and commercial are planning in parallel without much connection. I would like to talk about how you have helped other organizations at this stage, and what an engagement could look like for the next two quarters.',
    preferredContact: 'phone',
    status: 'new',
    createdAt: ago(0, 3),
  }),
  sample({
    id: 'inq_02',
    name: 'Marcus Oyelaran',
    email: 'marcus@oyelaran.example.com',
    phone: null,
    organization: 'Oyelaran & Partners',
    service: 'executive-individual-coaching',
    serviceTitle: 'Executive & Individual Coaching',
    message:
      'I recently stepped into a managing partner role and would value a coach for the first year. Mostly around delegation and leading former peers. Is there a short intro call available in the next couple of weeks?',
    preferredContact: 'email',
    status: 'new',
    createdAt: ago(1, 5),
  }),
  sample({
    id: 'inq_03',
    name: 'Priya Raman',
    email: 'priya.raman@example.org',
    phone: '(555) 010-8840',
    organization: 'Harbor Community Health',
    service: 'team-building',
    serviceTitle: 'Transformational Team Building',
    message:
      'Our leadership team of nine has merged with another clinic group and trust is low. We are looking for a one or two day offsite in the spring, with some follow-up afterwards. Budget is approved.',
    preferredContact: 'email',
    status: 'new',
    createdAt: ago(2, 1),
  }),
  sample({
    id: 'inq_04',
    name: 'Tom Becker',
    email: 'tbecker@example.com',
    phone: '(555) 010-4417',
    organization: 'Midwest Manufacturing Association',
    service: 'speaking',
    serviceTitle: 'Speaking',
    message:
      'We are planning our annual conference for September (about 400 attendees) and are looking for a keynote on leading through change. Could you share availability and what topics you usually cover?',
    preferredContact: 'phone',
    status: 'read',
    createdAt: ago(4, 2),
    updatedAt: ago(3, 20),
  }),
  sample({
    id: 'inq_05',
    name: 'Elena Sorvino',
    email: 'elena.sorvino@example.com',
    phone: null,
    organization: null,
    service: null,
    serviceTitle: null,
    message:
      'I am not sure which service fits. I run a family business that is about to hand over to the next generation and we need help with the transition, both the strategy and the people side.',
    preferredContact: 'email',
    status: 'read',
    createdAt: ago(6, 7),
    updatedAt: ago(5, 22),
  }),
  sample({
    id: 'inq_06',
    name: 'James Holloway',
    email: 'j.holloway@example.com',
    phone: '(555) 010-9902',
    organization: 'Copperleaf Capital',
    service: 'executive-organizational-advising',
    serviceTitle: 'Executive & Organizational Advising',
    message:
      'Two of our portfolio companies need an experienced advisor for their CEOs during a restructuring. Would you take on more than one engagement at once?',
    preferredContact: 'phone',
    status: 'read',
    createdAt: ago(9, 4),
    updatedAt: ago(8, 1),
  }),
  sample({
    id: 'inq_07',
    name: 'Aisha Grant',
    email: 'aisha.grant@example.com',
    phone: null,
    organization: 'Grant Design Studio',
    service: 'executive-individual-coaching',
    serviceTitle: 'Executive & Individual Coaching',
    message:
      'Following up after your talk at the regional women in business lunch. Thank you, it was excellent. I would like to learn more about coaching.',
    preferredContact: 'email',
    status: 'archived',
    createdAt: ago(18, 3),
    updatedAt: ago(15, 2),
  }),
  sample({
    id: 'inq_08',
    name: 'Robert Lin',
    email: 'robert.lin@example.com',
    phone: '(555) 010-3388',
    organization: 'Lin Biologics',
    service: 'life-sciences-advising',
    serviceTitle: 'Life Sciences Specialty Advising',
    message:
      'Looking for interim support for our head of operations role while we hire. Six months, possibly longer.',
    preferredContact: 'phone',
    status: 'archived',
    createdAt: ago(27, 6),
    updatedAt: ago(20, 1),
  }),
];

const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

/** TEMPORARY. Real version: GET admin/inquiries, newest first. */
export async function fetchAdminInquiries(): Promise<AdminInquiry[]> {
  return [...sampleInquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** TEMPORARY. Real version: GET admin/inquiries/:id, null on 404. */
export async function fetchAdminInquiry(id: string): Promise<AdminInquiry | null> {
  return sampleInquiries.find((inquiry) => inquiry.id === id) ?? null;
}

/** TEMPORARY. Real version: a server action that PATCHes admin/inquiries/:id { status }. */
export async function setInquiryStatusAction(
  id: string,
  status: InquiryStatus,
): Promise<ActionResult<AdminInquiry>> {
  await wait();
  const current = sampleInquiries.find((inquiry) => inquiry.id === id);

  if (!current) {
    return { success: false, code: 'NOT_FOUND', message: 'This inquiry no longer exists.' };
  }

  const updated: AdminInquiry = { ...current, status, updatedAt: new Date().toISOString() };
  sampleInquiries = sampleInquiries.map((inquiry) => (inquiry.id === id ? updated : inquiry));

  return { success: true, data: updated };
}

/** TEMPORARY. Real version: a server action that DELETEs admin/inquiries/:id. */
export async function deleteInquiryAction(id: string): Promise<ActionResult<null>> {
  await wait();
  sampleInquiries = sampleInquiries.filter((inquiry) => inquiry.id !== id);

  return { success: true, data: null };
}
