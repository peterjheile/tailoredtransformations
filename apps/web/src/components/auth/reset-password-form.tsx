'use client';

import { useState, type SubmitEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@/lib/auth.constants';
import { ArrowLeftIcon, CircleCheckIcon, Loader2Icon, TriangleAlertIcon } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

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
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="font-sans text-h4 font-semibold">Password reset successful</h1>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div role="status" className="flex gap-3 rounded-lg bg-muted p-4 text-small">
            <CircleCheckIcon className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            <p>Your password has been updated. You can now sign in with your new password.</p>
          </div>
        </CardContent>

        <CardFooter>
          <Link
            href="/admin/login"
            className={cn(buttonVariants({ size: 'lg' }), 'w-full no-underline')}
          >
            Return to login
          </Link>
        </CardFooter>
      </Card>
    );
  }

  if (!token || tokenError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="font-sans text-h4 font-semibold">Invalid reset link</h1>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="flex gap-3 rounded-lg bg-muted p-4 text-small">
            <TriangleAlertIcon className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
            <p>This password reset link is invalid or has expired. Please request a new one.</p>
          </div>
        </CardContent>

        <CardFooter>
          <Link
            href="/admin/forgot-password"
            className={cn(buttonVariants({ size: 'lg' }), 'w-full no-underline')}
          >
            Request a new reset link
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="font-sans text-h4 font-semibold">Reset password</h1>
        </CardTitle>
        <CardDescription>Enter a new password for your account.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} aria-busy={isLoading}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="password">New password</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={MAX_PASSWORD_LENGTH}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby="password-hint"
                required
              />
              <FieldDescription id="password-hint">
                {MIN_PASSWORD_LENGTH} to {MAX_PASSWORD_LENGTH} characters.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="confirm-password">Confirm password</FieldLabel>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                aria-invalid={Boolean(error) || undefined}
                required
              />
            </Field>

            {error && <FieldError>{error}</FieldError>}

            <Field>
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                {isLoading ? 'Resetting password...' : 'Reset password'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-small text-muted-foreground underline hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Return to login
        </Link>
      </CardFooter>
    </Card>
  );
}
