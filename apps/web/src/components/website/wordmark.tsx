import Link from 'next/link';
import { site } from '@/content/site';
import { cn } from '@/lib/utils';

/**
 * Text wordmark. PLACEHOLDER until the real logo exists: swap the inner
 * span for an <Image> of the logo and keep the link.
 */
export function Wordmark({
  inverse = false,
  className,
}: {
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex items-center gap-2.5 no-underline', className)}
      aria-label={`${site.name}, home`}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-9 place-items-center rounded-full font-display text-h4 font-normal',
          inverse ? 'bg-inverse-foreground text-inverse' : 'bg-primary text-primary-foreground',
        )}
      >
        T
      </span>
      <span
        className={cn(
          'font-display text-h3 font-normal',
          inverse ? 'text-inverse-foreground' : 'text-foreground',
        )}
      >
        {site.name}
      </span>
    </Link>
  );
}
