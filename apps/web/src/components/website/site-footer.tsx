import Link from 'next/link';
import { site } from '@/content/site';
import { getServices, serviceHref } from '@/content/services';
import { Icon } from './icon';
import { Container } from './section';
import { Wordmark } from './wordmark';
import { FullYear } from './full-year';
import { cacheLife } from 'next/cache';
import { Suspense } from 'react';

const linkClass =
  'text-inverse-muted-foreground no-underline transition-colors duration-(--duration-fast) hover:text-inverse-foreground';

/**
 * Cached as a whole (Cache Components): the services list and the copyright
 * year are both "static enough". The year refreshes daily; the services tag
 * set inside getServices() also invalidates this when the admin saves.
 */
export function SiteFooter() {
  return (
    <footer className="bg-inverse text-inverse-foreground">
      <Container size="wide" className="border-t border-inverse-border py-section-sm">
        <div className="grid gap-stack md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Wordmark inverse />
            <p className="max-w-sm text-small text-inverse-muted-foreground">{site.footer.blurb}</p>
            <a
              href={site.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-fit items-center gap-2 text-small ${linkClass}`}
            >
              <Icon name="linkedin" className="size-4" />
              LinkedIn
            </a>
          </div>

          <FooterColumn title="Explore" className="md:col-span-2">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Services" className="md:col-span-3">
            <Suspense fallback={<ExploreServicesLink />}>
              <FooterServiceLinks />
            </Suspense>
          </FooterColumn>

          <FooterColumn title="Contact" className="md:col-span-2">
            <li>
              <a href={`mailto:${site.contact.email}`} className={`break-all ${linkClass}`}>
                {site.contact.email}
              </a>
            </li>
            <li>
              <a href={`tel:${site.contact.phone.replace(/[^\d+]/g, '')}`} className={linkClass}>
                {site.contact.phone}
              </a>
            </li>
            <li className="text-inverse-muted-foreground">{site.contact.location}</li>
          </FooterColumn>
        </div>

        <div className="mt-stack flex flex-col gap-3 border-t border-inverse-border pt-6 text-small text-inverse-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <FooterYear /> {site.legalName}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            {site.footer.legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="mb-4 font-sans text-eyebrow text-inverse-brand uppercase">{title}</h2>
      <ul className="flex flex-col gap-3 text-small">{children}</ul>
    </div>
  );
}

async function FooterServiceLinks() {
  const services = await getServices();

  if (services.length === 0) {
    return <ExploreServicesLink />;
  }

  return (
    <>
      {services.map((service) => (
        <li key={service.slug}>
          <Link href={serviceHref(service)} className={linkClass}>
            {service.title}
          </Link>
        </li>
      ))}
    </>
  );
}

function ExploreServicesLink() {
  return (
    <li>
      <Link href="/services" className={linkClass}>
        Explore services
      </Link>
    </li>
  );
}

async function FooterYear() {
  'use cache';

  cacheLife('days');

  return <FullYear />;
}
