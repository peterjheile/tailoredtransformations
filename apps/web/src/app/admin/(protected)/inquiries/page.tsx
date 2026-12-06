import { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-server';
// TEMPORARY: swap for fetchAdminInquiries from '@/lib/api/admin-inquiries' (see lib/temporary/admin-inquiries.ts).
import { fetchAdminInquiries } from '@/lib/temporary/admin-inquiries';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { LoadError, TableSkeleton } from '@/components/admin/page-states';
import { InquiriesView } from '@/components/admin/inquiries/inquiries-view';
import { SampleDataNotice } from '@/components/admin/inquiries/sample-data-notice';

export const metadata: Metadata = { title: 'Inquiries' };

async function InquiriesContent() {
  await requireAdmin();

  const inquiries = await fetchAdminInquiries().catch((error) => {
    console.error('[admin] inquiries: could not load', error);
    return null;
  });

  if (!inquiries) return <LoadError what="inquiries" />;

  return <InquiriesView inquiries={inquiries} />;
}

export default function InquiriesPage() {
  return (
    <PageBody>
      <PageHeader
        title="Inquiries"
        description="Messages sent through the contact form, newest first."
      />
      <SampleDataNotice />
      <Suspense fallback={<TableSkeleton />}>
        <InquiriesContent />
      </Suspense>
    </PageBody>
  );
}
