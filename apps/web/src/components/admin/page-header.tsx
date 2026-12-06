import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';

/**
 * Title row for every admin page: optional back link, the page title
 * (sans, not the public site's serif), a one-line description and actions.
 */
export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col gap-4">
      {back && (
        <Link
          href={back.href}
          className="inline-flex w-fit items-center gap-1.5 text-small text-muted-foreground no-underline hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {back.label}
        </Link>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-sans text-h3 font-semibold">{title}</h1>
          {description && <p className="text-small text-muted-foreground">{description}</p>}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/** Standard width and spacing for an admin page's content. */
export function PageBody({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">{children}</div>;
}
