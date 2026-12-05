import Link from 'next/link';
import { site } from '@/content/site';
import { Container } from './section';
import { CtaLink } from './cta-link';
import { MobileNav } from './mobile-nav';
import { Wordmark } from './wordmark';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <Container size="wide" className="flex h-header items-center justify-between gap-6">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-8">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-small font-semibold text-muted-foreground no-underline transition-colors duration-(--duration-fast) hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <CtaLink href={site.primaryCta.href} className="h-10 px-5 text-small">
            {site.primaryCta.label}
          </CtaLink>
        </nav>
        <MobileNav />
      </Container>
    </header>
  );
}
