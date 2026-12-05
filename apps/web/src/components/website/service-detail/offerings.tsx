import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** What the service covers, then the formats it comes in, as tagged cards. */
export function ServiceOfferings({
  service,
  content,
}: {
  service: Service;
  content: ServicesPageContent['detail']['offerings'];
}) {
  const hasOfferings = service.offerings.items.length > 0;
  const hasFormats = service.formats.length > 0;

  if (!hasOfferings && !hasFormats) {
    return null;
  }

  const FormatsHeading = hasOfferings ? 'h3' : 'h2';
  const FormatHeading = hasOfferings ? 'h4' : 'h3';

  return (
    <Section aria-labelledby={hasOfferings ? 'offerings-title' : 'formats-title'}>
      <Container className="flex flex-col gap-section-sm">
        {hasOfferings && (
          <div className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
            <Reveal className="flex flex-col gap-4 lg:col-span-4">
              <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
              <h2 id="offerings-title" className="text-h2">
                {service.offerings.heading}
              </h2>
            </Reveal>

            <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
              {service.offerings.items.map((item, i) => (
                <Reveal
                  as="li"
                  key={`${item}-${i}`}
                  index={i % 2}
                  className="flex gap-4 border-b border-border py-5"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.8em] w-5 shrink-0 border-t-2 border-dashed border-highlight"
                  />
                  <span className="text-h4 font-medium text-foreground">{item}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        )}

        {hasFormats && (
          <div className="flex flex-col gap-8">
            <Reveal>
              <FormatsHeading id="formats-title" className={hasOfferings ? 'text-h3' : 'text-h2'}>
                {content.formatsTitle}
              </FormatsHeading>
            </Reveal>

            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {service.formats.map((format, i) => (
                <Reveal as="li" key={`${format.name}-${i}`} index={i} className="flex">
                  <article className="relative flex w-full flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-6 pt-9 text-card-foreground shadow-xs sm:p-7 sm:pt-10">
                    {/* tape edge */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-3 bg-ruler text-brand/35"
                    />

                    <p className="w-fit rounded-full bg-highlight-subtle px-3 py-1 font-mono text-eyebrow text-highlight-subtle-foreground uppercase">
                      {format.length}
                    </p>

                    <FormatHeading className="font-display text-h3 font-normal">
                      {format.name}
                    </FormatHeading>

                    <p className="text-body text-muted-foreground">{format.summary}</p>

                    {format.includes && format.includes.length > 0 && (
                      <ul className="mt-auto flex flex-col gap-2 border-t border-dashed border-border pt-4">
                        {format.includes.map((item, j) => (
                          <li
                            key={`${item}-${j}`}
                            className="flex gap-2.5 text-small text-foreground"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-brand"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </Section>
  );
}
