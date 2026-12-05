import type { AboutContent } from '@/content/about';
import { cn } from '@/lib/utils';
import { GrowLine } from '../grow-line';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

/** Career arc: hanging period labels and a line that draws as you scroll. */
export function Career({ content }: { content: AboutContent['career'] }) {
  return (
    <Section aria-labelledby="career-title">
      <Container className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
        <Reveal className="lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:col-span-4 lg:self-start">
          <SectionHeading
            id="career-title"
            eyebrow={content.eyebrow}
            title={content.title}
            lead={content.lead}
          />
        </Reveal>

        <div className="relative lg:col-span-8">
          {/* track + progress, aligned with the dots */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[5px] w-px bg-border sm:left-[calc(10.5rem+5px)]"
          />
          <GrowLine
            axis="y"
            scrub
            className="absolute top-2 bottom-2 left-[5px] w-px bg-brand sm:left-[calc(10.5rem+5px)]"
          />

          <ol className="relative flex flex-col gap-12 sm:gap-16">
            {content.chapters.map((chapter, i) => {
              const current = 'current' in chapter && chapter.current;
              return (
                <Reveal
                  as="li"
                  key={chapter.title}
                  index={i % 2}
                  className="grid grid-cols-[11px_1fr] gap-x-6 sm:grid-cols-[9rem_11px_1fr]"
                >
                  <p
                    className={cn(
                      'col-start-2 pb-2 font-display text-h4 font-normal italic sm:col-start-1 sm:pt-0 sm:pr-6 sm:pb-0 sm:text-right',
                      current ? 'text-highlight-text' : 'text-muted-foreground',
                    )}
                  >
                    {chapter.period}
                  </p>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative row-start-1 mt-2 size-[11px] rounded-full border-2 sm:row-start-auto',
                      current
                        ? 'border-highlight bg-highlight ring-6 ring-highlight-subtle'
                        : 'border-brand bg-background',
                    )}
                  />
                  <div className="col-start-2 flex flex-col gap-3 sm:col-start-3">
                    <h3 className="text-h3">{chapter.title}</h3>
                    <p className="max-w-prose-narrow text-body text-muted-foreground">
                      {chapter.body}
                    </p>
                    {'tags' in chapter && chapter.tags && (
                      <ul className="flex flex-wrap gap-2 pt-1" aria-label="Areas">
                        {chapter.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full bg-brand-subtle px-3 py-1 text-small font-semibold text-brand-subtle-foreground"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
