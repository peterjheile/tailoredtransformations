import type { HomeContent } from '@/content/home';
import { ContentImage } from '../content-image';
import { CtaLink } from '../cta-link';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

export function Founder({ content }: { content: HomeContent['founder'] }) {
  return (
    <Section tone="dawn" aria-labelledby="founder-title">
      <Container className="grid items-center gap-stack lg:grid-cols-12 lg:gap-x-16">
        <Reveal className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -bottom-5 -left-5 size-1/2 rounded-2xl bg-brand-subtle"
          />
          <ContentImage
            image={content.image}
            sizes="(min-width: 1024px) 34vw, (min-width: 640px) 28rem, 90vw"
            className="rounded-2xl shadow-card"
          />
        </Reveal>

        <Reveal index={1} className="flex flex-col gap-5 lg:col-span-7">
          <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
          <div className="flex flex-col gap-1">
            <h2 id="founder-title" className="text-h2">
              {content.name}
            </h2>
            <p className="text-body font-semibold text-muted-foreground">{content.role}</p>
          </div>
          {content.body.map((p) => (
            <p key={p} className="text-lead text-muted-foreground">
              {p}
            </p>
          ))}
          <ul aria-label="Areas of experience" className="flex flex-wrap gap-2 pt-1">
            {content.expertise.map((area) => (
              <li
                key={area}
                className="rounded-full border bg-card px-4 py-1.5 text-small font-semibold text-card-foreground"
              >
                {area}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-3">
            {content.ctas.map((cta) => (
              <CtaLink
                key={cta.href}
                href={cta.href}
                tone={cta.variant === 'secondary' ? 'secondary' : 'primary'}
                arrow={cta.variant !== 'secondary'}
              >
                {cta.label}
              </CtaLink>
            ))}
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
