'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { ArrowLeftIcon, Loader2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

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
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="font-sans text-h4 font-semibold">Two-factor authentication</h1>
        </CardTitle>
        <CardDescription>
          {useBackupCode
            ? 'Enter one of your unused backup codes.'
            : 'Enter the six-digit code from your authenticator app.'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} aria-busy={isLoading}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="verification-code">
                {useBackupCode ? 'Backup code' : 'Authentication code'}
              </FieldLabel>
              <Input
                id="verification-code"
                type="text"
                inputMode={useBackupCode ? 'text' : 'numeric'}
                autoComplete={useBackupCode ? 'off' : 'one-time-code'}
                autoCapitalize="none"
                spellCheck={false}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={useBackupCode ? undefined : 6}
                aria-invalid={Boolean(error) || undefined}
                className={cn(
                  'h-11 font-mono md:text-base',
                  !useBackupCode && 'text-center indent-[0.5em] tracking-[0.5em]',
                )}
                required
              />
            </Field>

            {error && <FieldError>{error}</FieldError>}

            <Field>
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                {isLoading ? 'Verifying...' : 'Verify'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={switchVerificationMethod}
                disabled={isLoading}
              >
                {useBackupCode ? 'Use authenticator code' : 'Use a backup code instead'}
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
