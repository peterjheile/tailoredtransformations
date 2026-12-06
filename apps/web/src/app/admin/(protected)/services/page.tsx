import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PlusIcon } from 'lucide-react';
import { requireAdmin } from '@/lib/auth-server';
import { fetchAdminServices } from '@/lib/api/admin-services';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { LoadError, TableSkeleton } from '@/components/admin/page-states';
import { ServicesTable } from '@/components/admin/services/services-table';

export const metadata: Metadata = { title: 'Services' };

async function ServicesContent() {
  await requireAdmin();

  const services = await fetchAdminServices().catch((error) => {
    console.error('[admin] services: could not load', error);
    return null;
  });

  if (!services) return <LoadError what="services" />;

  return <ServicesTable services={services} />;
}

export default function ServicesPage() {
  return (
    <PageBody>
      <PageHeader
        title="Services"
        description="Everything shown on /services. Drafts are hidden from visitors."
        actions={
          <Link href="/admin/services/new" className={cn(buttonVariants(), 'no-underline')}>
            <PlusIcon aria-hidden="true" />
            New service
          </Link>
        }
      />
      <Suspense fallback={<TableSkeleton />}>
        <ServicesContent />
      </Suspense>
    </PageBody>
  );
}
