import { Check } from 'lucide-react';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { cn } from '@/lib/utils';
import { ConcentricArcs } from '../concentric-arcs';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** Deep spruce band: who the service is for, and what changes for them. */
export function ServiceFitOutcomes({
  service,
  content,
}: {
  service: Service;
  content: ServicesPageContent['detail']['fit'];
}) {
  const hasClients = service.idealClients.length > 0;
  const hasOutcomes = service.outcomes.length > 0;

  if (!hasClients && !hasOutcomes) {
    return null;
  }

  const sectionLabel = [
    hasClients ? content.clientsTitle : null,
    hasOutcomes ? content.outcomesTitle : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Section tone="inverse" aria-label={sectionLabel} className="relative isolate overflow-hidden">
      <ConcentricArcs
        rings={7}
        className="absolute top-1/2 -left-64 -z-10 size-[44rem] -translate-y-1/2 text-inverse-foreground/[0.07]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-20 mix-blend-overlay"
      />

      <Container className="grid gap-section-sm lg:grid-cols-12 lg:gap-x-12">
        {hasClients && (
          <Reveal
            className={cn('flex flex-col gap-6', hasOutcomes ? 'lg:col-span-5' : 'lg:col-span-12')}
          >
            <h2 className="font-sans text-eyebrow text-inverse-brand uppercase">
              {content.clientsTitle}
            </h2>

            <ul className="flex flex-wrap gap-2.5">
              {service.idealClients.map((client, i) => (
                <li
                  key={`${client}-${i}`}
                  className="rounded-full border border-inverse-border px-4 py-2 font-display text-h4 font-normal text-inverse-foreground"
                >
                  {client}
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {hasOutcomes && (
          <div
            className={cn(
              'flex flex-col gap-6',
              hasClients ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-12',
            )}
          >
            <Reveal>
              <h2 className="font-sans text-eyebrow text-inverse-brand uppercase">
                {content.outcomesTitle}
              </h2>
            </Reveal>

            <ul className="flex flex-col divide-y divide-inverse-border">
              {service.outcomes.map((outcome, i) => (
                <Reveal
                  as="li"
                  key={`${outcome}-${i}`}
                  index={i}
                  className="flex items-start gap-4 py-4 first:pt-0"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground"
                  >
                    <Check className="size-4" strokeWidth={2.25} />
                  </span>

                  <span className="text-h4 font-medium text-inverse-foreground">{outcome}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </Section>
  );
}
