'use client';

import { useState, type SubmitEvent } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { ArrowLeftIcon, Loader2Icon, MailCheckIcon } from 'lucide-react';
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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });

      if (error) {
        setError('Unable to request a password reset. Please try again.');
        return;
      }

      setIsSubmitted(true);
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
          <h1 className="font-sans text-h4 font-semibold">Forgot password</h1>
        </CardTitle>
        {!isSubmitted && (
          <CardDescription>Enter your email address to request a password reset.</CardDescription>
        )}
      </CardHeader>

      <CardContent>
        {isSubmitted ? (
          <div role="status" className="flex gap-3 rounded-lg bg-muted p-4 text-small">
            <MailCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <p>
              If an account exists with that email address, you will receive a password reset link
              shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} aria-busy={isLoading}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(error) || undefined}
                  required
                />
              </Field>

              {error && <FieldError>{error}</FieldError>}

              <Field>
                <Button type="submit" size="lg" disabled={isLoading}>
                  {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                  {isLoading ? 'Sending...' : 'Send reset link'}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        )}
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
