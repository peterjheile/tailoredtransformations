import type { Metadata } from 'next';
import { NotFoundView } from '@/components/website/not-found/not-found-view';
import { SiteShell } from '@/components/website/site-shell';
import { notFoundPage } from '@/content/not-found';

export const metadata: Metadata = {
  title: notFoundPage.meta.title,
  description: notFoundPage.meta.description,
};

/**
 * Every URL that matches no route lands here. It renders inside the root
 * layout only, so it brings the site header and footer itself.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundView />
    </SiteShell>
  );
}
