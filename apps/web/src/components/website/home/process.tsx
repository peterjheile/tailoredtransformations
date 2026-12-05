import type { HomeContent } from '@/content/home';
import { Icon } from '../icon';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

export function Process({ content }: { content: HomeContent['process'] }) {
  return (
    <Section aria-labelledby="process-title">
      <Container className="flex flex-col gap-stack">
        <Reveal>
          <SectionHeading
            id="process-title"
            eyebrow={content.eyebrow}
            title={content.title}
            align="center"
          />
        </Reveal>
        <div className="relative">
          {/* Connecting line behind the icons on wide screens */}
          <div
            aria-hidden="true"
            className="absolute top-7 right-1/6 left-1/6 hidden h-px bg-border md:block"
          />
          <ol className="relative grid gap-8 md:grid-cols-3 md:gap-10">
            {content.steps.map((step, i) => (
              <Reveal
                as="li"
                key={step.title}
                index={i}
                className="flex flex-col items-center gap-4 text-center"
              >
                <span className="grid size-14 place-items-center rounded-full border bg-background text-brand shadow-sm">
                  <Icon name={step.icon} className="size-6" />
                </span>
                <h3 className="text-h4">{step.title}</h3>
                <p className="max-w-xs text-body text-muted-foreground">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
