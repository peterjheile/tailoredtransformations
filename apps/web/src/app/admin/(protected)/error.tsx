'use client';

import { useEffect } from 'react';
import { CircleAlertIcon, RotateCcwIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageBody } from '@/components/admin/page-header';

/** Shown inside the admin shell when a page fails to load (e.g. the API is down). */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[admin]', error);
  }, [error]);

  return (
    <PageBody>
      <Alert variant="destructive">
        <CircleAlertIcon aria-hidden="true" />
        <AlertTitle>This page could not be loaded</AlertTitle>
        <AlertDescription>The server may be unavailable. Try again in a moment.</AlertDescription>
      </Alert>
      <div>
        <Button variant="outline" onClick={reset}>
          <RotateCcwIcon aria-hidden="true" />
          Try again
        </Button>
      </div>
    </PageBody>
  );
}
