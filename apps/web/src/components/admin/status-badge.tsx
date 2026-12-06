import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { InquiryStatus } from '@/lib/types/admin-inquiry';

/** Published / Draft label for a service. */
export function ServiceStatusBadge({
  isPublished,
  className,
}: {
  isPublished: boolean;
  className?: string;
}) {
  return (
    <Badge
      variant={isPublished ? 'default' : 'outline'}
      className={cn(
        isPublished ? 'bg-brand-subtle text-brand-subtle-foreground' : 'text-muted-foreground',
        className,
      )}
    >
      {isPublished ? 'Published' : 'Draft'}
    </Badge>
  );
}

export const inquiryStatusLabels: Record<InquiryStatus, string> = {
  new: 'New',
  read: 'Read',
  archived: 'Archived',
};

/** New / Read / Archived label for an inquiry. New is the warm highlight so it stands out. */
export function InquiryStatusBadge({
  status,
  className,
}: {
  status: InquiryStatus;
  className?: string;
}) {
  return (
    <Badge
      variant={status === 'new' ? 'default' : status === 'read' ? 'outline' : 'secondary'}
      className={cn(
        status === 'new' && 'bg-highlight-subtle text-highlight-subtle-foreground',
        status !== 'new' && 'text-muted-foreground',
        className,
      )}
    >
      {inquiryStatusLabels[status]}
    </Badge>
  );
}
