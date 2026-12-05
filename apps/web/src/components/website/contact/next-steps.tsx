import type { ContactPageContent } from '@/content/contact';
import { cn } from '@/lib/utils';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Seam } from '../seam';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';
import { SewnButton } from '../sewn-button';

/** What happens after sending: four buttons sewn along one seam. */
export function NextSteps({ content }: { content: ContactPageContent['next'] }) {
  const last = content.steps.length - 1;
  return (
    <Section tone="tint" aria-labelledby="next-steps-title" className="overflow-hidden">
      <Container className="flex flex-col gap-stack">
        <Reveal>
          <SectionHeading
            id="next-steps-title"
            eyebrow={content.eyebrow}
            title={
              <>
                {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
              </>
            }
          />
        </Reveal>

        <div className="relative pt-4">
          {/* the seam on small screens runs down the buttons; on wide screens each step sews to the next */}
          <Seam axis="y" className="absolute top-10 bottom-10 left-6 text-brand/40 md:hidden" />

          <ol
            className="grid gap-10 md:grid-cols-(--steps-cols) md:gap-8"
            style={
              {
                '--steps-cols': `repeat(${content.steps.length}, minmax(0, 1fr))`,
              } as React.CSSProperties
            }
          >
            {content.steps.map((step, i) => (
              <Reveal
                as="li"
                key={step.title}
                index={i + 1}
                className="relative grid grid-cols-[3rem_1fr] gap-x-5 md:flex md:flex-col md:gap-5"
              >
                {i < last && (
                  <Seam className="absolute top-6 left-12 -right-8 hidden text-brand/40 md:block" />
                )}
                <SewnButton
                  className={cn(
                    'relative',
                    i === last ? 'bg-highlight text-highlight-foreground' : 'bg-card text-brand',
                  )}
                />
                <div className="flex flex-col gap-2">
                  <p className="flex items-baseline gap-3">
                    <span className="font-display text-h3 leading-none font-normal text-brand italic">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-eyebrow font-normal text-muted-foreground uppercase">
                      {step.when}
                    </span>
                  </p>
                  <h3 className="text-h4">{step.title}</h3>
                  <p className="text-small text-muted-foreground">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
