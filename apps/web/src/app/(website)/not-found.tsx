import type { Metadata } from 'next';
import { NotFoundView } from '@/components/website/not-found/not-found-view';
import { notFoundPage } from '@/content/not-found';

export const metadata: Metadata = {
  title: notFoundPage.meta.title,
  description: notFoundPage.meta.description,
};

/**
 * notFound() called from a public page (e.g. /services/[slug] with an
 * unknown slug) lands here, inside (website)/layout.tsx, so the header and
 * footer come from the layout.
 */
export default function WebsiteNotFound() {
  return <NotFoundView />;
}
