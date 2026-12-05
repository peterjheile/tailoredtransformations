import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serviceHref, serviceNumber } from '@/content/services';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Emphasis } from '../emphasis';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

/**
 * "Finding your fit": a sizing chart that maps a need to a service.
 * Rows come from each service's `fit` line, so it follows the data.
 */
export function FitGuide({
  content,
  services,
}: {
  content: ServicesPageContent['fit'];
  services: Service[];
}) {
  if (services.length === 0) {
    return null;
  }

  return (
    <Section id="fit" tone="tint" aria-labelledby="fit-title" className="relative overflow-hidden">
      <Container className="flex flex-col gap-stack">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <Reveal className="lg:col-span-7">
            <SectionHeading
              id="fit-title"
              eyebrow={content.eyebrow}
              title={
                <>
                  {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
                </>
              }
              className="max-w-none"
            />
          </Reveal>
          <Reveal index={1} className="lg:col-span-5">
            <p className="text-lead text-muted-foreground">{content.lead}</p>
          </Reveal>
        </div>

        <div>
          {/* chart header on a tape-measure edge */}
          <div aria-hidden="true" className="hidden md:block">
            <div className="grid grid-cols-12 gap-x-8 pb-3 text-eyebrow text-brand uppercase">
              <span className="col-span-7 col-start-2">{content.needLabel}</span>
              <span className="col-span-4">{content.serviceLabel}</span>
            </div>
            <GrowLine className="h-4 w-full bg-ruler text-brand/40" />
          </div>
          <ul className="border-t border-brand/30 md:border-t-0">
            {services.map((service, i) => (
              <Reveal as="li" key={service.slug} index={i % 3}>
                <Link
                  href={serviceHref(service)}
                  className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-b border-brand/20 py-6 no-underline transition-colors duration-(--duration-base) hover:bg-background/60 md:grid-cols-12 md:items-center md:gap-x-8 md:py-7"
                >
                  <span
                    aria-hidden="true"
                    className="row-span-2 font-display text-h3 font-normal text-highlight-text italic md:row-span-1 md:pl-2"
                  >
                    {serviceNumber(service)}
                  </span>
                  <span className="text-h4 font-normal text-foreground md:col-span-7">
                    {service.fit}
                  </span>
                  <span className="flex items-center justify-between gap-3 text-small font-semibold text-brand md:col-span-4">
                    <span>
                      <span className="sr-only">{content.serviceLabel}: </span>
                      {service.title}
                    </span>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-brand/30 transition-colors duration-(--duration-base) group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-0.5"
                      />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
