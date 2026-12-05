import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireAdminRole } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';
import LogoutButton from '@/components/auth/logout-button';
import TwoFactorSettings from '@/components/auth/two-factor-settings';
import { AuthShell } from '@/components/admin/auth-shell';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

async function SetupTwoFactorContent() {
  const { user } = await requireAdminRole();

  if (user.twoFactorEnabled === true) {
    redirect('/admin');
  }

  return (
    <AuthShell size="md">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="font-sans text-h4 font-semibold">Secure your account</h1>
          </CardTitle>
          <CardDescription>
            Two-factor authentication is required for all administrator accounts. Complete the
            setup below to access your dashboard.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <TwoFactorSettings enabled={false} required />
        </CardContent>

        <CardFooter className="justify-center border-t">
          <LogoutButton redirectTo="/admin/login" />
        </CardFooter>
      </Card>
    </AuthShell>
  );
}

export default function SetupTwoFactorPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <SetupTwoFactorContent />
    </Suspense>
  );
}
