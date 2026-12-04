'use client';

import { useState, type SubmitEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@/lib/auth.constants';

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();

  const token = searchParams.get('token');
  const tokenError = searchParams.get('error');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');

    if (!token || tokenError) {
      setError('Invalid or expired password reset link.');
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      setError(
        `Password must contain between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        setError(error.message || 'Unable to reset password.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setIsSuccess(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Password Reset Successful</h1>

        <p role="status">
          Your password has been updated. You can now sign in with your new password.
        </p>

        <Link href="/admin/login" className="text-sm underline">
          Return to login
        </Link>
      </div>
    );
  }

  if (!token || tokenError) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Invalid Reset Link</h1>

        <p>This password reset link is invalid or has expired. Please request a new one.</p>

        <Link href="/admin/forgot-password" className="text-sm underline">
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Reset Password</h1>

      <p className="text-sm">Enter a new password for your account.</p>

      <label htmlFor="password">New password</label>

      <input
        id="password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        className="rounded-md border p-3"
        required
      />

      <label htmlFor="confirm-password">Confirm password</label>

      <input
        id="confirm-password"
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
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
        {isLoading ? 'Resetting password...' : 'Reset password'}
      </button>

      <Link href="/admin/login" className="text-sm underline">
        Return to login
      </Link>
    </form>
  );
}
