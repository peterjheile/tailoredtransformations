import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serviceHref, serviceNumber } from '@/content/services';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';
import { Swatch } from '../swatch';

type Props = {
  /** The other services, each with its position in the full list (for its cloth). */
  others: { service: Service; index: number }[];
  content: ServicesPageContent['detail']['others'];
  numberPrefix: string;
};

/** Links to the other services, each on its own swatch (internal linking for SEO too). */
export function OtherServices({ others, content, numberPrefix }: Props) {
  if (others.length === 0) {
    return null;
  }

  return (
    <Section aria-labelledby="others-title" spacing="sm">
      <Container size="wide" className="flex flex-col gap-stack">
        <Reveal>
          <SectionHeading id="others-title" eyebrow={content.eyebrow} title={content.title} />
        </Reveal>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {others.map(({ service, index }, i) => (
            <Reveal as="li" key={service.slug} index={i} className="flex">
              <Link
                href={serviceHref(service)}
                className="group flex w-full flex-col gap-4 text-foreground no-underline"
              >
                <Swatch
                  index={index}
                  size="sm"
                  icon={service.icon}
                  number={`${numberPrefix} ${serviceNumber(service)}`}
                  image={service.image}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  quality={90}
                  className="aspect-[4/3] w-full shadow-xs transition-all duration-(--duration-base) ease-brand group-hover:-translate-y-1 group-hover:shadow-card"
                />
                <h3 className="text-h4 transition-colors duration-(--duration-base) group-hover:text-brand">
                  {service.title}
                </h3>
                <p className="text-small text-muted-foreground">{service.tagline}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-small font-semibold text-brand">
                  {service.shortTitle}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
