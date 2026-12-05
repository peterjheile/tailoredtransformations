import { MotionProvider } from './motion-provider';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/**
 * Header + main + footer around public content. Same markup as
 * app/(website)/layout.tsx, for pages that live outside the (website) group,
 * such as the root not-found page. (website)/layout.tsx may use it too.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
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
