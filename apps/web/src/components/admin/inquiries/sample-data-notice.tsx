import { FlaskConicalIcon } from 'lucide-react';
// TEMPORARY: delete this component (and its uses) once inquiries come from the API.
import { INQUIRIES_ARE_SAMPLE_DATA } from '@/lib/temporary/admin-inquiries';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/** Says plainly that the inquiries shown are examples, while storage is not built. */
export function SampleDataNotice({ compact = false }: { compact?: boolean }) {
  if (!INQUIRIES_ARE_SAMPLE_DATA) return null;

  if (compact) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <FlaskConicalIcon className="size-3.5" aria-hidden="true" />
        Sample data
      </p>
    );
  }

  return (
    <Alert>
      <FlaskConicalIcon aria-hidden="true" />
      <AlertTitle>Sample inquiries</AlertTitle>
      <AlertDescription>
        Inquiry storage is not connected yet, so these are examples. Status changes and deletes here
        are not saved.
      </AlertDescription>
    </Alert>
  );
}
