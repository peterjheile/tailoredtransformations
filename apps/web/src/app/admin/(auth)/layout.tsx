import { Suspense, type ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';

async function AuthGuard({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (session?.user.role === 'admin') {
    redirect('/admin');
  }

  if (session) {
    redirect('/admin/unauthorized');
  }

  return <>{children}</>;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AuthGuard>{children}</AuthGuard>
    </Suspense>
  );
}
