import { Suspense, type ReactNode } from 'react';
import { requireAdmin } from '@/lib/auth-server';
import LogoutButton from '@/components/auth/logout-button';
import AuthLoading from '@/components/auth/auth-loading';

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <>
      <header className="flex items-center justify-between border-b p-6">
        <span className="font-semibold">Tailored Transformations Admin</span>

        <LogoutButton redirectTo="/admin/login" />
      </header>

      {children}
    </>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}
