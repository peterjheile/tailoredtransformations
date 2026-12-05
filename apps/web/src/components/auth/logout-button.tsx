'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Loader2Icon, LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LogoutButtonProps {
  redirectTo?: string;
}

export default function LogoutButton({ redirectTo = '/' }: LogoutButtonProps) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setIsLoading(true);
    setError('');

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setError(error.message || 'Unable to sign out.');
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button type="button" variant="outline" onClick={handleLogout} disabled={isLoading}>
        {isLoading ? (
          <Loader2Icon className="animate-spin" aria-hidden="true" />
        ) : (
          <LogOutIcon aria-hidden="true" />
        )}
        {isLoading ? 'Signing out...' : 'Sign out'}
      </Button>

      {error && (
        <p role="alert" className="text-small text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
