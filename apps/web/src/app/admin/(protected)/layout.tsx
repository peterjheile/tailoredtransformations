import { Suspense, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';
import { AdminShell } from '@/components/admin/admin-shell';
// TEMPORARY: swap for fetchAdminInquiries from '@/lib/api/admin-inquiries' (see lib/temporary/admin-inquiries.ts).
import { fetchAdminInquiries } from '@/lib/temporary/admin-inquiries';

/*
 * REFERENCE: merge into your existing (protected)/layout.tsx.
 * Keep your own guard exactly as it is; the only additions are wrapping the
 * children in <AdminShell> and the new-inquiries count for the sidebar badge.
 */

export const metadata: Metadata = {
  title: { template: '%s · Admin', default: 'Admin' },
  robots: { index: false, follow: false },
};

async function ProtectedShell({ children }: { children: ReactNode }) {
  const { user } = await requireAdmin();

  // The badge is a nice-to-have: never let it take the whole admin down.
  const newInquiries = await fetchAdminInquiries()
    .then((inquiries) => inquiries.filter((inquiry) => inquiry.status === 'new').length)
    .catch(() => 0);

  return (
    <AdminShell user={{ name: user.name, email: user.email }} newInquiries={newInquiries}>
      {children}
    </AdminShell>
  );
}

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ProtectedShell>{children}</ProtectedShell>
    </Suspense>
  );
}
