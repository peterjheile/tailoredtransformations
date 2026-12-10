import { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-server';
import { fetchAdminInquiries } from '@/lib/api/admin-inquiries';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { LoadError, TableSkeleton } from '@/components/admin/page-states';
import { InquiriesView } from '@/components/admin/inquiries/inquiries-view';

export const metadata: Metadata = { title: 'Inquiries' };

async function InquiriesContent() {
  await requireAdmin();

  const inquiries = await fetchAdminInquiries().catch(() => {
    console.error('[admin] inquiries: could not load');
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
      <Suspense fallback={<TableSkeleton />}>
        <InquiriesContent />
      </Suspense>
    </PageBody>
  );
}
