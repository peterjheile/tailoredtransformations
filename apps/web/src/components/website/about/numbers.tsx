import type { AboutContent } from '@/content/about';
import { ConcentricArcs } from '../concentric-arcs';
import { CountUp } from '../count-up';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** Deep spruce band of big serif numerals that count up into view. */
export function Numbers({ content }: { content: AboutContent['numbers'] }) {
  return (
    <Section
      tone="inverse"
      spacing="sm"
      aria-labelledby="numbers-title"
      className="relative isolate overflow-hidden"
    >
      <ConcentricArcs
        rings={7}
        className="absolute top-1/2 -right-48 -z-10 size-[44rem] -translate-y-1/2 text-inverse-foreground/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-20 mix-blend-overlay"
      />
      <Container className="flex flex-col gap-stack">
        <Reveal>
          <h2 id="numbers-title" className="font-sans text-eyebrow text-inverse-brand uppercase">
            {content.title}
          </h2>
        </Reveal>
        <dl className="grid gap-10 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-inverse-border">
          {content.items.map((stat, i) => (
            <Reveal
              key={stat.label}
              index={i}
              className="flex flex-col gap-3 sm:px-8 sm:first:pl-0 sm:last:pr-0"
            >
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-display text-numeral text-inverse-brand">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
              <dd aria-hidden="true" className="text-h4 text-inverse-foreground">
                {stat.label}
              </dd>
              {stat.detail && (
                <dd className="max-w-xs text-small text-inverse-muted-foreground">{stat.detail}</dd>
              )}
            </Reveal>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
