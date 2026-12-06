import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-server';
import { fetchAdminService } from '@/lib/api/admin-services';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { FormSkeleton } from '@/components/admin/page-states';
import { ServiceForm } from '@/components/admin/services/service-form';

export const metadata: Metadata = { title: 'Edit service' };

async function EditServiceContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  const service = await fetchAdminService(id);

  if (!service) notFound();

  return (
    <>
      <PageHeader
        back={{ href: '/admin/services', label: 'Services' }}
        title={service.title}
        description={`/services/${service.slug}`}
      />
      <ServiceForm key={service.id} service={service} />
    </>
  );
}

export default function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PageBody>
      <Suspense fallback={<FormSkeleton />}>
        <EditServiceContent params={params} />
      </Suspense>
    </PageBody>
  );
}
