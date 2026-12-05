import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** "Sound familiar?": the needs the service answers, set as large serif lines. */
export function ServiceNeeds({
  service,
  content,
}: {
  service: Service;
  content: ServicesPageContent['detail']['needs'];
}) {
  if (service.needs.length === 0) {
    return null;
  }

  return (
    <Section aria-labelledby="needs-title">
      <Container className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
        <Reveal className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:col-span-4 lg:self-start">
          <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
          <h2 id="needs-title" className="text-h2">
            {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
          </h2>
        </Reveal>

        <ul className="flex flex-col lg:col-span-8">
          {service.needs.map((need, i) => (
            <Reveal
              as="li"
              key={`${need}-${i}`}
              index={i % 2}
              className="grid grid-cols-[2rem_1fr] gap-x-4 border-t border-border py-7 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_1fr] sm:py-9"
            >
              <span aria-hidden="true" className="font-display text-h2 leading-none text-highlight">
                “
              </span>
              <p className="font-display text-h3 font-normal text-foreground sm:text-h2">{need}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
