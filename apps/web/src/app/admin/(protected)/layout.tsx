import { Suspense, type ReactNode } from 'react';
import { requireAdmin } from '@/lib/auth-server';
import LogoutButton from '@/components/auth/logout-button';
import AuthLoading from '@/components/auth/auth-loading';
import Link from 'next/link';

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <>
      <header className="flex items-center justify-between border-b p-6">
        <span className="font-semibold">Tailored Transformations Admin</span>

        <nav className="flex items-center gap-4">
          <Link href="/admin">Dashboard</Link>

          <Link href="/admin/settings">Settings</Link>

          <LogoutButton redirectTo="/admin/login" />
        </nav>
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
