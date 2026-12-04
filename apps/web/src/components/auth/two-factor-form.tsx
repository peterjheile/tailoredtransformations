'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

export default function TwoFactorForm() {
  const router = useRouter();

  const [code, setCode] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  function switchVerificationMethod() {
    setUseBackupCode((previous) => !previous);
    setCode('');
    setError('');
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');

    const verificationCode = code.trim();

    if (!useBackupCode && !/^\d{6}$/.test(verificationCode)) {
      setError('Enter a valid six-digit authentication code.');
      return;
    }

    if (!verificationCode) {
      setError('Enter a verification code.');
      return;
    }

    setIsLoading(true);

    try {
      const result = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({
            code: verificationCode,
            trustDevice: false,
          })
        : await authClient.twoFactor.verifyTotp({
            code: verificationCode,
            trustDevice: false,
          });

      if (result.error) {
        setError(result.error.message || 'Unable to verify your code.');
        return;
      }

      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-2xl font-semibold">Two-Factor Authentication</h1>

      <p className="text-sm">
        {useBackupCode
          ? 'Enter one of your unused backup codes.'
          : 'Enter the six-digit code from your authenticator app.'}
      </p>

      <label htmlFor="verification-code">
        {useBackupCode ? 'Backup code' : 'Authentication code'}
      </label>

      <input
        id="verification-code"
        type="text"
        inputMode={useBackupCode ? 'text' : 'numeric'}
        autoComplete={useBackupCode ? 'off' : 'one-time-code'}
        autoCapitalize="none"
        spellCheck={false}
        value={code}
        onChange={(event) => setCode(event.target.value)}
        maxLength={useBackupCode ? undefined : 6}
        className="rounded-md border p-3"
        required
      />

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-md bg-blue-600 p-3 text-white disabled:opacity-50"
      >
        {isLoading ? 'Verifying...' : 'Verify'}
      </button>

      <button
        type="button"
        onClick={switchVerificationMethod}
        disabled={isLoading}
        className="text-sm underline"
      >
        {useBackupCode ? 'Use authenticator code' : 'Use a backup code instead'}
      </button>

      <Link href="/admin/login" className="text-sm underline">
        Return to login
      </Link>
    </form>
  );
}
