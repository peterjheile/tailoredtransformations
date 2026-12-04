import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';
import LogoutButton from '@/components/auth/logout-button';
import AuthLoading from '@/components/auth/auth-loading';

async function UnauthorizedContent() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role === 'admin') {
    redirect('/admin');
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col gap-4">
        <h1 className="text-2xl font-semibold">Access Denied</h1>

        <p>Your account does not have permission to access the administrator dashboard.</p>

        <div className="rounded-md border p-4">
          <p className="text-sm">Currently signed in as:</p>
          <p className="font-medium">{session.user.name}</p>
          <p className="text-sm">{session.user.email}</p>
        </div>

        <p>Sign out to continue with a different account.</p>

        <LogoutButton redirectTo="/admin/login" />

        <Link href="/" className="text-sm underline">
          Return to website
        </Link>
      </div>
    </main>
  );
}

export default function UnauthorizedPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <UnauthorizedContent />
    </Suspense>
  );
}
