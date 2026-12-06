'use client';

import { useState, useTransition } from 'react';
import { Loader2Icon } from 'lucide-react';
import { toast } from 'sonner';
// TEMPORARY: swap for the real inquiries server action (see lib/temporary/admin-inquiries.ts).
import { deleteInquiryAction } from '@/lib/temporary/admin-inquiries';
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

/** Confirms and permanently deletes an inquiry. Stays open with the error if it fails. */
export function DeleteInquiryDialog({
  inquiry,
  open,
  onOpenChange,
  onDeleted,
}: {
  inquiry: { id: string; name: string } | null;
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
    if (!inquiry) return;
    setError('');

    startTransition(async () => {
      try {
        const result = await deleteInquiryAction(inquiry.id);

        if (!result.success) {
          setError(failureMessage(result));
          return;
        }

        toast.success(`Deleted the inquiry from ${inquiry.name}.`);
        onOpenChange(false);
        onDeleted(inquiry.id);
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
            Delete this inquiry?
          </AlertDialogTitle>
          <AlertDialogDescription>
            The message from{' '}
            <strong className="font-semibold text-foreground">{inquiry?.name}</strong> and their
            contact details will be deleted for good. To keep it out of the way instead, archive it.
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
            {isPending ? 'Deleting...' : 'Delete inquiry'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
