import { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-server';
import { fetchAdminServices } from '@/lib/api/admin-services';
import { fetchAdminInquiries } from '@/lib/api/admin-inquiries';
import { DashboardView } from '@/components/admin/dashboard/dashboard-view';
import { PageBody } from '@/components/admin/page-header';
import { DashboardSkeleton } from '@/components/admin/page-states';

export const metadata: Metadata = { title: 'Dashboard' };

async function DashboardContent() {
  const { user } = await requireAdmin();

  // The dashboard requires a fresh timestamp for each authenticated request.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  const [services, inquiries] = await Promise.all([
    fetchAdminServices().catch(() => {
      console.error('[admin] dashboard: could not load services');
      return null;
    }),
    fetchAdminInquiries().catch(() => {
      console.error('[admin] dashboard: could not load inquiries');
      return [];
    }),
  ]);

  return (
    <DashboardView
      user={{ name: user.name, email: user.email }}
      services={services}
      inquiries={inquiries}
      now={now}
    />
  );
}

export default function DashboardPage() {
  return (
    <PageBody>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </PageBody>
  );
}
