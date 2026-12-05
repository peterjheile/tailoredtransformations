import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/content/home';
import { serviceHref } from '@/content/services';
import type { Service } from '@/content/types';
import { cn } from '@/lib/utils';
import { CtaLink } from '../cta-link';
import { Icon } from '../icon';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

type Props = {
  content: HomeContent['services'];
  /** Passed in by the page so the data source can change (static → API). */
  services: Service[];
};

export function ServicesOverview({ content, services }: Props) {
  return (
    <Section tone="tint" aria-labelledby="services-title">
      <Container className="flex flex-col gap-stack">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              id="services-title"
              eyebrow={content.eyebrow}
              title={content.title}
              lead={content.lead}
            />
          </Reveal>
          <Reveal index={1} className="shrink-0">
            <CtaLink href={content.cta.href} tone="secondary" arrow>
              {content.cta.label}
            </CtaLink>
          </Reveal>
        </div>

        {/* 3 + 2 on large screens: first row thirds, second row halves */}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {services.map((service, i) => (
            <Reveal
              as="li"
              key={service.slug}
              index={i}
              className={cn(
                'flex',
                i < 3 ? 'lg:col-span-2' : 'lg:col-span-3',
                // odd count: let the last card span both columns on tablets
                i === services.length - 1 &&
                  services.length % 2 === 1 &&
                  'sm:col-span-2 lg:col-span-3',
              )}
            >
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={serviceHref(service)}
      className="group flex w-full flex-col gap-4 rounded-xl border bg-card p-6 text-card-foreground no-underline shadow-xs transition-all duration-(--duration-base) ease-brand hover:-translate-y-0.5 hover:shadow-card sm:p-8"
    >
      <span className="grid size-12 place-items-center rounded-lg bg-brand-subtle text-brand-subtle-foreground">
        <Icon name={service.icon} className="size-6" />
      </span>
      <h3 className="text-h4">{service.title}</h3>
      <p className="text-body text-muted-foreground">{service.tagline}</p>
      <p className="text-small text-muted-foreground">
        <span className="font-semibold text-foreground">For: </span>
        {service.audience}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-small font-semibold text-brand">
        Learn more
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-1"
        />
        <span className="sr-only"> about {service.title}</span>
      </span>
    </Link>
  );
}
