import { MotionProvider } from '@/components/website/motion-provider';
import { SiteFooter } from '@/components/website/site-footer';
import { SiteHeader } from '@/components/website/site-header';

/** Shell for every public page: header, main, footer. */
export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </MotionProvider>
  );
}
