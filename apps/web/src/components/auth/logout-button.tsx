'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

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
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoading}
        className="rounded-md bg-red-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isLoading ? 'Signing out...' : 'Sign out'}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
