import { notFound } from 'next/navigation';

/**
 * Catch-all for /admin/* URLs that match no admin page. Real routes always
 * win over a catch-all, so this only ever sees unknown addresses. It sends
 * them to admin/not-found.tsx instead of the public site's 404.
 */
export default function AdminCatchAll() {
  notFound();
}
