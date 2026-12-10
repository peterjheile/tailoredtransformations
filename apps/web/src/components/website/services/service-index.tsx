import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serviceHref, serviceNumber } from '@/content/services';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { Swatch } from '../swatch';
import { ServiceRail } from './service-rail';

type Props = {
  content: ServicesPageContent['index'];
  numberPrefix: string;
  services: Service[];
};

/** Published services as long editorial entries, with a sticky contents rail. */
export function ServiceIndex({ content, numberPrefix, services }: Props) {
  if (services.length === 0) {
    return null;
  }

  return (
    <Section aria-label={content.railLabel} className="pt-section-sm">
      <Container size="wide" className="grid gap-x-12 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[calc(var(--header-height)+3rem)] pt-16">
            <ServiceRail
              label={content.railLabel}
              items={services.map((s) => ({
                id: s.slug,
                number: serviceNumber(s),
                label: s.shortTitle,
              }))}
            />
          </div>
        </div>

        <div className="flex flex-col lg:col-span-9">
          {services.map((service, i) => (
            <ServiceEntry
              key={service.slug}
              service={service}
              index={i}
              content={content}
              numberPrefix={numberPrefix}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}

function ServiceEntry({
  service,
  index,
  content,
  numberPrefix,
}: {
  service: Service;
  index: number;
  content: ServicesPageContent['index'];
  numberPrefix: string;
}) {
  const titleId = `${service.slug}-title`;
  return (
    <article
      id={service.slug}
      aria-labelledby={titleId}
      className="grid gap-8 py-14 sm:py-16 md:grid-cols-12 md:gap-x-10"
    >
      <div className="relative md:col-span-12">
        <div aria-hidden="true" className="h-px w-full bg-border" />
        <GrowLine className="absolute inset-x-0 top-0 h-px bg-brand" />
      </div>

      <Reveal className="md:order-2 md:col-span-5">
        <Swatch
          index={index}
          icon={service.icon}
          number={`${numberPrefix} ${serviceNumber(service)}`}
          label={service.shortTitle}
          image={service.image}
          quality={90}
          sizes="(min-width: 1280px) 480px, (min-width: 1024px) 35vw, (min-width: 768px) 40vw, 100vw"
          className="aspect-[4/3] w-full shadow-lift md:aspect-[4/5]"
        />
      </Reveal>

      <div className="flex flex-col gap-6 md:order-1 md:col-span-7">
        <Reveal className="flex flex-col gap-4">
          <p
            aria-hidden="true"
            className="font-display text-h3 font-normal text-highlight-text italic"
          >
            {serviceNumber(service)}
          </p>
          <h2 id={titleId} className="text-h2">
            <Link
              href={serviceHref(service)}
              className="text-foreground no-underline transition-colors duration-(--duration-base) hover:text-brand"
            >
              {service.title}
            </Link>
          </h2>
          <p className="text-lead text-foreground">{service.tagline}</p>
          <p className="text-body text-muted-foreground">{service.summary}</p>
        </Reveal>

        {service.offerings.items.length > 0 && (
          <Reveal index={1}>
            <h3 className="text-eyebrow text-brand uppercase">{service.offerings.heading}</h3>

            <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
              {service.offerings.items.map((item, i) => (
                <li key={`${item}-${i}`} className="flex gap-3 text-small text-foreground">
                  <span
                    aria-hidden="true"
                    className="mt-[0.7em] w-4 shrink-0 border-t border-dashed border-brand"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal
          index={2}
          className="flex flex-col gap-5 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <p className="max-w-md text-small text-muted-foreground">
            <span className="font-semibold text-foreground">{content.forLabel}: </span>
            {service.audience}
          </p>
          <Link
            href={serviceHref(service)}
            className="group inline-flex shrink-0 items-center gap-2 text-small font-semibold text-brand no-underline"
          >
            <span className="underline decoration-brand/30 underline-offset-4 transition-colors duration-(--duration-fast) group-hover:decoration-brand">
              {content.explorePrefix} {service.shortTitle.toLowerCase()}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      </div>
    </article>
  );
}
