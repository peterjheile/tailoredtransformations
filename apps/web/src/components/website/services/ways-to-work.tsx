import Link from 'next/link';
import { serviceHref } from '@/content/services';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Emphasis } from '../emphasis';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

/**
 * Engagement shapes laid along a tape measure, shortest to longest.
 * The tape unrolls as it comes into view; each shape hangs from a marker.
 */
export function WaysToWork({
  content,
  services,
}: {
  content: ServicesPageContent['ways'];
  services: Service[];
}) {
  const bySlug = new Map(services.map((service) => [service.slug, service]));

  const shapes = content.shapes.filter((shape) => shape.services.some((slug) => bySlug.has(slug)));

  if (shapes.length === 0) {
    return null;
  }

  const cols = shapes.length;

  return (
    <Section aria-labelledby="ways-title" className="overflow-hidden">
      <Container className="flex flex-col gap-stack">
        <Reveal>
          <SectionHeading
            id="ways-title"
            eyebrow={content.eyebrow}
            title={
              <>
                {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
              </>
            }
            lead={content.lead}
            className="max-w-2xl"
          />
        </Reveal>

        <div className="relative pt-2">
          {/* the tape (wide screens): ticks, hairline and scale words */}
          <div aria-hidden="true" className="hidden md:block">
            <div className="flex justify-between pb-2 font-mono text-eyebrow text-muted-foreground uppercase">
              {content.scale.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
            <GrowLine className="h-6 w-full bg-ruler text-brand/45" />
            <GrowLine className="h-px w-full bg-brand/50" />
          </div>
          {/* the tape (small screens): vertical */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-4 bg-ruler-y text-brand/35 md:hidden"
          />

          {/* column count follows the data */}
          <ol
            className="grid gap-10 pl-10 md:grid-cols-(--ways-cols) md:gap-6 md:pl-0"
            style={{ '--ways-cols': `repeat(${cols}, minmax(0, 1fr))` } as React.CSSProperties}
          >
            {shapes.map((shape, i) => (
              <Reveal as="li" key={shape.name} index={i} className="relative flex flex-col gap-3">
                <span aria-hidden="true" className="hidden h-8 w-px bg-brand md:block" />
                <span
                  aria-hidden="true"
                  className="absolute top-2 -left-[2.1rem] size-2.5 rounded-full bg-highlight ring-4 ring-highlight-subtle md:static md:-mt-3 md:-ml-[4.5px] md:ring-0"
                />
                <p className="font-display text-h3 font-normal text-brand italic">{shape.length}</p>
                <h3 className="text-h4">{shape.name}</h3>
                <p className="text-small text-muted-foreground">{shape.body}</p>
                <ul className="flex flex-wrap gap-1.5 pt-1" aria-label="Services">
                  {shape.services.map((slug) => {
                    const service = bySlug.get(slug);
                    if (!service) return null;
                    return (
                      <li key={slug}>
                        <Link
                          href={serviceHref(service)}
                          className="inline-block rounded-full bg-brand-subtle px-2.5 py-1 text-small font-semibold text-brand-subtle-foreground no-underline transition-colors duration-(--duration-fast) hover:bg-brand hover:text-brand-foreground"
                        >
                          {service.shortTitle}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
