import { cn } from '@/lib/utils';

/** Small label on stand-in images so nobody ships them by accident. */
export function PlaceholderTag({
  className,
  label = 'Placeholder image',
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        'absolute top-3 left-3 rounded-full bg-background/85 px-3 py-1 text-small font-semibold text-muted-foreground shadow-xs backdrop-blur',
        className,
      )}
    >
      {label}
    </span>
  );
}
