import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireAdminRole } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';
import LogoutButton from '@/components/auth/logout-button';
import TwoFactorSettings from '@/components/auth/two-factor-settings';

async function SetupTwoFactorContent() {
  const { user } = await requireAdminRole();

  if (user.twoFactorEnabled === true) {
    redirect('/admin');
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col gap-6">
        <h1 className="text-2xl font-semibold">Secure Your Account</h1>

        <p>
          Two-factor authentication is required for all administrator accounts. Complete the setup
          below to access your dashboard.
        </p>

        <TwoFactorSettings enabled={false} required />

        <LogoutButton redirectTo="/admin/login" />
      </div>
    </main>
  );
}

export default function SetupTwoFactorPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <SetupTwoFactorContent />
    </Suspense>
  );
}
