'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { authClient } from '@/lib/auth-client';
import { Loader2Icon, ShieldCheckIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface TwoFactorSettingsProps {
  enabled: boolean;
  required?: boolean;
}

export default function TwoFactorSettings({ enabled, required = false }: TwoFactorSettingsProps) {
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const [totpURI, setTotpURI] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const [step, setStep] = useState<'initial' | 'verify' | 'complete'>('initial');

  const [managementAction, setManagementAction] = useState<'disable' | 'regenerate' | null>(null);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleEnable(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const { data, error } = await authClient.twoFactor.enable({
        password,
      });

      if (error) {
        setError(error.message || 'Unable to set up two-factor authentication.');
        return;
      }

      if (!data || !('totpURI' in data) || !data.totpURI) {
        setError('Unable to retrieve authenticator information.');
        return;
      }

      setTotpURI(data.totpURI);
      setBackupCodes(data.backupCodes);
      setPassword('');
      setStep('verify');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDisable(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const { error } = await authClient.twoFactor.disable({
        password,
      });

      if (error) {
        setError(error.message || 'Unable to disable two-factor authentication.');
        return;
      }

      setPassword('');
      setBackupCodes([]);
      setTotpURI('');
      setManagementAction(null);
      setStep('initial');

      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRegenerate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const { data, error } = await authClient.twoFactor.generateBackupCodes({
        password,
      });

      if (error) {
        setError(error.message || 'Unable to generate backup codes.');
        return;
      }

      if (!data?.backupCodes) {
        setError('Unable to retrieve backup codes.');
        return;
      }

      setBackupCodes(data.backupCodes);
      setPassword('');
      setManagementAction(null);
      setStep('complete');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerify(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');

    if (!/^\d{6}$/.test(code)) {
      setError('Enter a valid six-digit authentication code.');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await authClient.twoFactor.verifyTotp({
        code,
        trustDevice: false,
      });

      if (error) {
        setError(error.message || 'Unable to verify authentication code.');
        return;
      }

      setCode('');
      setTotpURI('');
      setStep('complete');

      if (!required) {
        router.refresh();
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleComplete() {
    setBackupCodes([]);
    setStep('initial');

    if (required) {
      router.replace('/admin');
    }

    router.refresh();
  }

  function handleManagementAction(action: 'disable' | 'regenerate' | null) {
    setPassword('');
    setError('');
    setManagementAction(action);
  }

  return (
    <section aria-labelledby="two-factor-heading" className="flex w-full max-w-md flex-col gap-5">
      <h2 id="two-factor-heading" className="font-sans text-body font-semibold">
        Two-factor authentication
      </h2>

      {step === 'initial' && enabled && (
        <div className="flex flex-col gap-5">
          <p className="inline-flex items-center gap-2 text-small font-medium text-success">
            <ShieldCheckIcon className="size-5" aria-hidden="true" />
            Two-factor authentication is enabled.
          </p>

          {!managementAction && (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleManagementAction('regenerate')}
              >
                Generate new backup codes
              </Button>

              <Button
                type="button"
                variant="destructive"
                onClick={() => handleManagementAction('disable')}
              >
                Disable two-factor authentication
              </Button>
            </div>
          )}

          {managementAction && (
            <form
              onSubmit={managementAction === 'disable' ? handleDisable : handleRegenerate}
              aria-busy={isLoading}
              className="flex flex-col gap-5 rounded-lg border p-4"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-body font-semibold">
                  {managementAction === 'disable'
                    ? 'Disable two-factor authentication'
                    : 'Generate new backup codes'}
                </h3>

                <p className="text-small text-muted-foreground">
                  {managementAction === 'disable'
                    ? 'Disabling two-factor authentication will reduce the security of your account.'
                    : 'Generating new backup codes will invalidate all of your existing backup codes.'}
                </p>
              </div>

              <Field>
                <FieldLabel htmlFor="management-password">Current password</FieldLabel>
                <Input
                  id="management-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(error) || undefined}
                  required
                />
              </Field>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isLoading}
                  onClick={() => handleManagementAction(null)}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant={managementAction === 'disable' ? 'destructive' : 'default'}
                  disabled={isLoading}
                >
                  {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                  {isLoading
                    ? 'Processing...'
                    : managementAction === 'disable'
                      ? 'Confirm and disable'
                      : 'Generate backup codes'}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {step === 'initial' && !enabled && (
        <form onSubmit={handleEnable} aria-busy={isLoading}>
          <FieldGroup>
            <p className="text-small text-muted-foreground">
              Protect your account with an additional verification code from an authenticator app.
            </p>

            <Field>
              <FieldLabel htmlFor="two-factor-password">Current password</FieldLabel>
              <Input
                id="two-factor-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error) || undefined}
                required
              />
            </Field>

            <Field>
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                {isLoading ? 'Preparing setup...' : 'Set up two-factor authentication'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerify} aria-busy={isLoading}>
          <FieldGroup>
            <div className="flex flex-col items-center gap-4 rounded-lg border p-4">
              <p className="text-center text-small text-muted-foreground">
                Scan this QR code using your authenticator app.
              </p>

              {/* Quiet zone stays white in dark mode so phones can scan it. */}
              <div className="w-fit rounded-md bg-qr-surface p-4">
                <QRCodeSVG value={totpURI} size={200} />
              </div>
            </div>

            <Field>
              <FieldLabel htmlFor="two-factor-code">Authentication code</FieldLabel>
              <FieldDescription>
                Enter the six-digit code generated by your app to complete the setup.
              </FieldDescription>
              <Input
                id="two-factor-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={6}
                aria-invalid={Boolean(error) || undefined}
                className="h-11 text-center indent-[0.5em] font-mono tracking-[0.5em] md:text-base"
                required
              />
            </Field>

            <Field>
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                {isLoading ? 'Verifying...' : 'Verify and enable'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}

      {step === 'complete' && (
        <div className="flex flex-col gap-5">
          <p role="status" className="inline-flex items-center gap-2 font-medium text-success">
            <ShieldCheckIcon className="size-5" aria-hidden="true" />
            Your backup codes are ready.
          </p>

          <div className="flex flex-col gap-1">
            <h3 className="text-body font-semibold">Backup codes</h3>

            <p className="text-small text-muted-foreground">
              Save these codes somewhere secure. Each code can be used once if you lose access to
              your authenticator app.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border bg-muted p-4">
            {backupCodes.map((backupCode) => (
              <code key={backupCode} className="font-mono text-small">
                {backupCode}
              </code>
            ))}
          </div>

          <Button type="button" size="lg" onClick={handleComplete}>
            I have saved my backup codes
          </Button>
        </div>
      )}

      {error && <FieldError>{error}</FieldError>}
    </section>
  );
}
