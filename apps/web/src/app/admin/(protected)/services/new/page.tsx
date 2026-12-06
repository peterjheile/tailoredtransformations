import type { Metadata } from 'next';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { ServiceForm } from '@/components/admin/services/service-form';

export const metadata: Metadata = { title: 'New service' };

export default function NewServicePage() {
  return (
    <PageBody>
      <PageHeader
        back={{ href: '/admin/services', label: 'Services' }}
        title="New service"
        description="It is saved as a draft unless you switch on Published."
      />
      <ServiceForm />
    </PageBody>
  );
}
