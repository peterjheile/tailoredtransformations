import type { AboutContent } from '@/content/about';
import { Emphasis } from '../emphasis';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

/**
 * The tailoring method: four verbs hung from a tape-measure ruler that
 * unrolls as the section comes into view.
 */
export function Approach({ content }: { content: AboutContent['approach'] }) {
  return (
    <Section tone="tint" aria-labelledby="approach-title" className="relative overflow-hidden">
      <Container className="flex flex-col gap-stack">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <Reveal className="lg:col-span-7">
            <SectionHeading
              id="approach-title"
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

        <div className="relative pt-4">
          {/* the tape: a ruler that unrolls, with a hairline edge */}
          <div aria-hidden="true" className="hidden md:block">
            <GrowLine className="h-6 w-full bg-ruler text-brand/40" />
            <GrowLine className="h-px w-full bg-brand/40" />
          </div>

          <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
            {content.steps.map((step, i) => (
              <Reveal
                as="li"
                key={step.word}
                index={i}
                className="relative flex flex-col gap-3 border-t border-brand/25 pt-6 md:border-t-0 md:pt-0"
              >
                {/* marker dropping from the tape */}
                <span aria-hidden="true" className="hidden h-10 w-px bg-brand md:block" />
                <span
                  aria-hidden="true"
                  className="-mt-1 hidden size-2 -translate-x-[3.5px] rounded-full bg-highlight md:block"
                />
                <p className="font-display text-h1 text-brand italic md:pt-2">{step.word}</p>
                <h3 className="text-h4">{step.title}</h3>
                <p className="text-body text-muted-foreground">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
