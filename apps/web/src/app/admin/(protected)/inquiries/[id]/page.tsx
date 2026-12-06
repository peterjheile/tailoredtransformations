import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-server';
// TEMPORARY: swap for fetchAdminInquiry from '@/lib/api/admin-inquiries' (see lib/temporary/admin-inquiries.ts).
import { fetchAdminInquiry } from '@/lib/temporary/admin-inquiries';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { FormSkeleton } from '@/components/admin/page-states';
import { InquiryDetail } from '@/components/admin/inquiries/inquiry-detail';
import { SampleDataNotice } from '@/components/admin/inquiries/sample-data-notice';

export const metadata: Metadata = { title: 'Inquiry' };

async function InquiryContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  const inquiry = await fetchAdminInquiry(id);

  if (!inquiry) notFound();

  return (
    <>
      <PageHeader
        back={{ href: '/admin/inquiries', label: 'Inquiries' }}
        title={inquiry.name}
        description={
          inquiry.serviceTitle ? `About ${inquiry.serviceTitle}` : 'Not sure which service yet'
        }
      />
      <SampleDataNotice />
      <InquiryDetail key={inquiry.id} inquiry={inquiry} />
    </>
  );
}

export default function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PageBody>
      <Suspense fallback={<FormSkeleton />}>
        <InquiryContent params={params} />
      </Suspense>
    </PageBody>
  );
}
