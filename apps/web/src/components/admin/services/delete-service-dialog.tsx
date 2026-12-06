'use client';

import { useState, useTransition } from 'react';
import { Loader2Icon } from 'lucide-react';
import { toast } from 'sonner';
import { deleteServiceAction } from '@/lib/actions/admin-services';
import { failureMessage, UNEXPECTED_ERROR } from '@/lib/admin/feedback';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

/**
 * Confirms and permanently deletes a service. Controlled: the caller opens it
 * with `service` and closes it through onOpenChange. The dialog stays open
 * (and shows the error) if the delete fails.
 */
export function DeleteServiceDialog({
  service,
  open,
  onOpenChange,
  onDeleted,
}: {
  service: { id: string; title: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: (id: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    if (!next) setError('');
    onOpenChange(next);
  }

  function handleDelete() {
    if (!service) return;
    setError('');

    startTransition(async () => {
      try {
        const result = await deleteServiceAction(service.id);

        if (!result.success) {
          setError(failureMessage(result));
          return;
        }

        toast.success(`Deleted "${service.title}".`);
        onOpenChange(false);
        onDeleted(service.id);
      } catch {
        setError(UNEXPECTED_ERROR);
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-sans text-base font-semibold">
            Delete this service?
          </AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="font-semibold text-foreground">{service?.title}</strong> and its page
            will be removed from the website for good. This cannot be undone. To hide it for now,
            switch it to draft instead.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p role="alert" className="text-small text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
            {isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            {isPending ? 'Deleting...' : 'Delete service'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
