'use client';

import { useState, type SubmitEvent } from 'react';
import { authClient } from '@/lib/auth-client';

import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@/lib/auth.constants';
import { CircleCheckIcon, Loader2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setIsSuccess(false);

    if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH) {
      setError(
        `Password must contain between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setError('Your new password must be different from your current password.');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        setError(error.message || 'Unable to change password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSuccess(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="change-password-heading"
      aria-busy={isLoading}
      className="flex w-full max-w-md flex-col gap-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="change-password-heading" className="font-sans text-body font-semibold">
          Change password
        </h2>
        <p className="text-small text-muted-foreground">
          Changing your password signs you out on your other devices.
        </p>
      </div>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="current-password">Current password</FieldLabel>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            aria-invalid={Boolean(error) || undefined}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="new-password">New password</FieldLabel>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby="new-password-hint"
            required
          />
          <FieldDescription id="new-password-hint">
            Between {MIN_PASSWORD_LENGTH} and {MAX_PASSWORD_LENGTH} characters.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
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
      </FieldGroup>

      {error && (
        <p role="alert" className="text-small text-destructive">
          {error}
        </p>
      )}

      {isSuccess && (
        <p
          role="status"
          className="inline-flex items-center gap-2 text-small font-medium text-success"
        >
          <CircleCheckIcon className="size-4" aria-hidden="true" />
          Your password has been successfully updated.
        </p>
      )}

      <div>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          {isLoading ? 'Updating password...' : 'Change password'}
        </Button>
      </div>
    </form>
  );
}
