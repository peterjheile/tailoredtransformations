import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';
import ChangePasswordForm from '@/components/auth/change-password-form';
import TwoFactorSettings from '@/components/auth/two-factor-settings';

async function SettingsContent() {
  const { user } = await requireAdmin();

  return (
    <main className="flex flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Account Settings</h1>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Account Information</h2>

        <p>Name: {user.name}</p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
      </section>

      <section className="border-t pt-6">
        <ChangePasswordForm />
      </section>

      <section className="border-t pt-6">
        <TwoFactorSettings enabled={user.twoFactorEnabled ?? false} />
      </section>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <SettingsContent />
    </Suspense>
  );
}
