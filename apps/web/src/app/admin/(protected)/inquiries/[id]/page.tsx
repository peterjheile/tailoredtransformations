import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-server';
import { fetchAdminInquiry } from '@/lib/api/admin-inquiries';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { FormSkeleton, LoadError } from '@/components/admin/page-states';
import { InquiryDetail } from '@/components/admin/inquiries/inquiry-detail';

export const metadata: Metadata = { title: 'Inquiry' };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function InquiryContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;

  if (!UUID_PATTERN.test(id)) notFound();

  const inquiry = await fetchAdminInquiry(id).catch(() => {
    console.error('[admin] inquiry: could not load');
    return undefined;
  });

  if (inquiry === undefined) {
    return <LoadError what="inquiry" />;
  }

  if (inquiry === null) notFound();

  return (
    <>
      <PageHeader
        back={{ href: '/admin/inquiries', label: 'Inquiries' }}
        title={inquiry.name}
        description={
          inquiry.serviceTitle ? `About ${inquiry.serviceTitle}` : 'Not sure which service yet'
        }
      />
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
