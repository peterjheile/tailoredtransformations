import ChangePasswordForm from '@/components/auth/change-password-form';
import TwoFactorSettings from '@/components/auth/two-factor-settings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type SettingsUser = {
  name: string;
  email: string;
  role?: string | null;
  twoFactorEnabled?: boolean | null;
};

const roleLabels: Record<string, string> = { admin: 'Administrator' };

/**
 * Settings page body: account details, password and two-factor, one card each.
 * ChangePasswordForm and TwoFactorSettings get exactly the props they had
 * before; TwoFactorSettings brings its own heading, so its card has none.
 */
export function AccountSettings({ user }: { user: SettingsUser }) {
  const role = user.role ? (roleLabels[user.role] ?? user.role) : null;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>The details you sign in with.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-3 text-small">
            <Detail label="Name" value={user.name} />
            <Detail label="Email" value={user.email} />
            {role && <Detail label="Role" value={role} />}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TwoFactorSettings enabled={user.twoFactorEnabled ?? false} />
        </CardContent>
      </Card>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-all">{value}</dd>
    </div>
  );
}
