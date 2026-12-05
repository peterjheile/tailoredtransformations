import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';
import LogoutButton from '@/components/auth/logout-button';
import AuthLoading from '@/components/auth/auth-loading';
import { AuthShell } from '@/components/admin/auth-shell';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

async function UnauthorizedContent() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role === 'admin') {
    redirect('/admin');
  }

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="font-sans text-h4 font-semibold">Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your account does not have permission to access the administrator dashboard.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="rounded-lg bg-muted p-4">
            <p className="text-small text-muted-foreground">Currently signed in as</p>
            <p className="font-medium">{session.user.name}</p>
            <p className="text-small text-muted-foreground">{session.user.email}</p>
          </div>

          <p className="text-small text-muted-foreground">
            Sign out to continue with a different account.
          </p>
        </CardContent>

        <CardFooter className="flex-col gap-3">
          <LogoutButton redirectTo="/admin/login" />
        </CardFooter>
      </Card>
    </AuthShell>
  );
}

export default function UnauthorizedPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <UnauthorizedContent />
    </Suspense>
  );
}
