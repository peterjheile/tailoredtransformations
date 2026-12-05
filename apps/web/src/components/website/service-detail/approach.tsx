import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Emphasis } from '../emphasis';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

/** How the service helps: steps hung from a tape measure that unrolls in view. */
export function ServiceApproach({
  service,
  content,
}: {
  service: Service;
  content: ServicesPageContent['detail']['approach'];
}) {
  if (service.approach.length === 0) {
    return null;
  }

  const cols = Math.min(service.approach.length, 3);
  return (
    <Section tone="tint" aria-labelledby="approach-title" className="relative overflow-hidden">
      <Container className="flex flex-col gap-stack">
        <Reveal>
          <SectionHeading
            id="approach-title"
            eyebrow={content.eyebrow}
            title={
              <>
                {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
              </>
            }
            className="max-w-2xl"
          />
        </Reveal>

        <div className="relative pt-4">
          <div aria-hidden="true" className="hidden md:block">
            <GrowLine className="h-6 w-full bg-ruler text-brand/40" />
            <GrowLine className="h-px w-full bg-brand/40" />
          </div>

          {/* column count follows the data */}
          <ol
            className="grid gap-10 md:grid-cols-(--steps) md:gap-8"
            style={{ '--steps': `repeat(${cols}, minmax(0, 1fr))` } as React.CSSProperties}
          >
            {service.approach.map((step, i) => (
              <Reveal
                as="li"
                key={`${step.title}-${i}`}
                index={i}
                className="relative flex flex-col gap-3 border-t border-brand/25 pt-6 md:border-t-0 md:pt-0"
              >
                <span aria-hidden="true" className="hidden h-10 w-px bg-brand md:block" />
                <span
                  aria-hidden="true"
                  className="-mt-1 hidden size-2 -translate-x-[3.5px] rounded-full bg-highlight md:block"
                />
                <p aria-hidden="true" className="font-display text-h1 text-brand italic md:pt-2">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="text-h4">{step.title}</h3>
                <p className="max-w-sm text-body text-muted-foreground">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
