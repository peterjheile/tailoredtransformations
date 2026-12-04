'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { authClient } from '@/lib/auth-client';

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
    <div className="flex w-full max-w-md flex-col gap-4">
      <h2 className="text-xl font-semibold">Two-Factor Authentication</h2>

      {step === 'initial' && enabled && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-green-600">Two-factor authentication is enabled.</p>

          {!managementAction && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleManagementAction('regenerate')}
                className="rounded-md border p-3"
              >
                Generate new backup codes
              </button>

              <button
                type="button"
                onClick={() => handleManagementAction('disable')}
                className="rounded-md bg-red-600 p-3 text-white"
              >
                Disable two-factor authentication
              </button>
            </div>
          )}

          {managementAction && (
            <form
              onSubmit={managementAction === 'disable' ? handleDisable : handleRegenerate}
              className="flex flex-col gap-4"
            >
              <h3 className="font-semibold">
                {managementAction === 'disable'
                  ? 'Disable two-factor authentication'
                  : 'Generate new backup codes'}
              </h3>

              <p className="text-sm">
                {managementAction === 'disable'
                  ? 'Disabling two-factor authentication will reduce the security of your account.'
                  : 'Generating new backup codes will invalidate all of your existing backup codes.'}
              </p>

              <label htmlFor="management-password">Current password</label>

              <input
                id="management-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-md border p-3"
                required
              />

              <button
                type="submit"
                disabled={isLoading}
                className={`rounded-md p-3 text-white disabled:opacity-50 ${
                  managementAction === 'disable' ? 'bg-red-600' : 'bg-blue-600'
                }`}
              >
                {isLoading
                  ? 'Processing...'
                  : managementAction === 'disable'
                    ? 'Confirm and disable'
                    : 'Generate backup codes'}
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleManagementAction(null)}
                className="text-sm underline"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}

      {step === 'initial' && !enabled && (
        <form onSubmit={handleEnable} className="flex flex-col gap-4">
          <p className="text-sm">
            Protect your account with an additional verification code from an authenticator app.
          </p>

          <label htmlFor="two-factor-password">Current password</label>

          <input
            id="two-factor-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-md border p-3"
            required
          />

          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-blue-600 p-3 text-white disabled:opacity-50"
          >
            {isLoading ? 'Preparing setup...' : 'Set up two-factor authentication'}
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <p className="text-sm">Scan this QR code using your authenticator app.</p>

          <div className="w-fit rounded-md bg-white p-4">
            <QRCodeSVG value={totpURI} size={200} />
          </div>

          <p className="text-sm">
            Enter the six-digit code generated by your app to complete the setup.
          </p>

          <label htmlFor="two-factor-code">Authentication code</label>

          <input
            id="two-factor-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            maxLength={6}
            className="rounded-md border p-3"
            required
          />

          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-blue-600 p-3 text-white disabled:opacity-50"
          >
            {isLoading ? 'Verifying...' : 'Verify and enable'}
          </button>
        </form>
      )}

      {step === 'complete' && (
        <div className="flex flex-col gap-4">
          <p role="status" className="text-green-600">
            Your backup codes are ready.
          </p>

          <h3 className="font-semibold">Backup codes</h3>

          <p className="text-sm">
            Save these codes somewhere secure. Each code can be used once if you lose access to your
            authenticator app.
          </p>

          <div className="grid grid-cols-2 gap-2 rounded-md border p-4">
            {backupCodes.map((backupCode) => (
              <code key={backupCode} className="text-sm">
                {backupCode}
              </code>
            ))}
          </div>

          <button
            type="button"
            onClick={handleComplete}
            className="rounded-md bg-blue-600 p-3 text-white"
          >
            I have saved my backup codes
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
