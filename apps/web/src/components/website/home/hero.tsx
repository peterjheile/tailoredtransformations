import type { HomeContent } from '@/content/home';
import { ContentImage } from '../content-image';
import { CtaLink } from '../cta-link';
import { Reveal } from '../reveal';
import { Container } from '../section';

export function Hero({ content }: { content: HomeContent['hero'] }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-(image:--gradient-hero) pt-section-sm pb-section"
    >
      <Container size="wide" className="grid items-center gap-y-stack lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Reveal onMount>
            <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
          </Reveal>
          <Reveal onMount index={1}>
            <h1 id="hero-title" className="text-display">
              {content.title} <em className="text-brand">{content.titleEmphasis}</em>
            </h1>
          </Reveal>
          <Reveal onMount index={2}>
            <p className="max-w-prose-narrow text-lead text-muted-foreground">{content.lead}</p>
          </Reveal>
          <Reveal onMount index={3} className="flex flex-wrap gap-3 pt-2">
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
          </Reveal>
        </div>

        <Reveal
          onMount
          index={2}
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
        >
          {/* Decorative apricot sun behind the portrait */}
          <div
            aria-hidden="true"
            className="absolute -top-8 -right-8 size-2/3 rounded-full bg-highlight/35 blur-2xl"
          />
          <ContentImage
            image={content.image}
            priority
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 28rem, 90vw"
            className="rounded-2xl shadow-lift"
          />
          <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-xl border bg-card px-5 py-4 shadow-card sm:-left-8">
            <span className="font-display text-h1 text-brand">{content.badge.value}</span>
            <span className="max-w-32 text-small font-semibold text-card-foreground">
              {content.badge.label}
            </span>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
