import { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-server';
import { PageBody, PageHeader } from '@/components/admin/page-header';
import { FormSkeleton } from '@/components/admin/page-states';
import { AccountSettings } from '@/components/admin/settings/account-settings';

export const metadata: Metadata = { title: 'Settings' };

async function SettingsContent() {
  const { user } = await requireAdmin();

  return <AccountSettings user={user} />;
}

export default function SettingsPage() {
  return (
    <PageBody>
      <PageHeader title="Settings" description="Your account, password and sign-in security." />
      <Suspense fallback={<FormSkeleton />}>
        <SettingsContent />
      </Suspense>
    </PageBody>
  );
}
