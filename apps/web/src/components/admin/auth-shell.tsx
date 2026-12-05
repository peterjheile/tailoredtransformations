import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { site } from '@/content/site';
import { cn } from '@/lib/utils';

/**
 * Plain frame for the signed-out admin screens (login, forgot password,
 * two-factor, reset password). Centres one narrow column with the brand
 * name above it and a way back to the public site below. Pages inside it
 * render just their Card. Use size="md" for wider content (two-factor setup).
 */
export function AuthShell({
  children,
  size = 'sm',
}: {
  children: React.ReactNode;
  size?: 'sm' | 'md';
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-semibold text-foreground no-underline"
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-md bg-primary text-small text-primary-foreground"
          >
            {site.name.charAt(0)}
          </span>
          {site.name}
        </Link>

        <div className={cn('w-full', size === 'md' ? 'max-w-md' : 'max-w-sm')}>{children}</div>
      </main>

      <footer className="flex flex-col items-center gap-2 p-6 text-small text-muted-foreground">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 no-underline hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Back to website
        </Link>
      </footer>
    </div>
  );
}
