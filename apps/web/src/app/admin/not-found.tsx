import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '@/components/admin/auth-shell';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

/**
 * 404 for /admin/*. Plain, like the other admin screens. Reached through
 * admin/[...slug]/page.tsx (unknown admin URLs) or any notFound() call
 * inside /admin. Shows nothing about the admin, so it needs no session check.
 */
export default function AdminNotFound() {
  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="font-sans text-h4 font-semibold">Page not found</h1>
          </CardTitle>
          <CardDescription>
            There is no admin page at this address. The link may be mistyped, or the page may have
            moved.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/admin" className={buttonVariants({ className: 'w-full no-underline' })}>
            Go to dashboard
          </Link>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
