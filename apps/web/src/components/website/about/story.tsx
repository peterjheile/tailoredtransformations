import type { AboutContent } from '@/content/about';
import { cn } from '@/lib/utils';
import { Emphasis } from '../emphasis';
import { Icon } from '../icon';
import { PullQuote } from '../pull-quote';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** Long-form founder bio: sticky title + fact file, drop cap, pull quote. */
export function Story({ content }: { content: AboutContent['story'] }) {
  const [first, ...rest] = content.body;
  return (
    <Section aria-labelledby="story-title">
      <Container className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
        <aside className="flex flex-col gap-10 lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:col-span-4 lg:self-start">
          <Reveal className="flex flex-col gap-4">
            <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
            <h2 id="story-title" className="text-h2">
              {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
            </h2>
          </Reveal>
          <Reveal index={1}>
            <FactFile content={content.facts} />
          </Reveal>
        </aside>

        <div className="flex flex-col gap-8 lg:col-span-7 lg:col-start-6 lg:pt-2">
          <Reveal>
            <p
              className={cn(
                'text-lead text-foreground',
                'first-letter:float-left first-letter:mt-1.5 first-letter:mr-3 first-letter:font-display first-letter:text-dropcap first-letter:text-brand',
              )}
            >
              {first}
            </p>
          </Reveal>
          <Reveal className="py-6 sm:py-10 sm:pl-12">
            <PullQuote text={content.quote.text} attribution={content.quote.attribution} />
          </Reveal>
          {rest.map((p) => (
            <Reveal key={p}>
              <p className="text-lead text-muted-foreground">{p}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

function FactFile({ content }: { content: AboutContent['story']['facts'] }) {
  return (
    <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-7">
      <h3 className="text-eyebrow text-muted-foreground uppercase">{content.title}</h3>
      <dl className="mt-4 divide-y divide-border">
        {content.items.map((fact) => (
          <div key={fact.label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-small">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="font-semibold text-card-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <a
        href={content.linkedin.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-4 inline-flex items-center gap-2 text-small font-semibold text-brand no-underline"
      >
        <Icon name="linkedin" className="size-4" />
        <span className="underline decoration-brand/30 underline-offset-4 transition-colors duration-(--duration-fast) group-hover:decoration-brand">
          {content.linkedin.label}
        </span>
      </a>
    </div>
  );
}
