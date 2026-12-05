import { Suspense } from 'react';
import ResetPasswordForm from '@/components/auth/reset-password-form';
import { AuthShell } from '@/components/admin/auth-shell';

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={<p className="text-center text-small text-muted-foreground">Loading...</p>}
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
