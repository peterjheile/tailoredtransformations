import type { AboutContent } from '@/content/about';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { PortraitFrame } from '../portrait-frame';
import { Reveal } from '../reveal';
import { Container } from '../section';
import { SplitWords } from '../split-words';

export function AboutHero({ content }: { content: AboutContent['hero'] }) {
  const titleWords = content.title.split(' ').length;
  return (
    <section
      aria-labelledby="about-hero-title"
      className="relative isolate overflow-hidden bg-(image:--gradient-hero) pt-section-sm pb-section"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.07] mix-blend-multiply"
      />

      <Container
        size="wide"
        className="grid items-center gap-y-section-sm lg:grid-cols-12 lg:gap-x-12"
      >
        <div className="flex flex-col gap-7 lg:col-span-7">
          <Reveal onMount>
            <p className="flex items-center gap-3 text-eyebrow text-brand uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-brand" />
              {content.eyebrow}
            </p>
          </Reveal>
          <h1 id="about-hero-title" className="text-display">
            <SplitWords text={content.title} delay={0.1} />{' '}
            <Emphasis onMount delay={0.2 + titleWords * 0.08 + 0.5}>
              <SplitWords text={content.titleEmphasis} delay={0.1 + titleWords * 0.08} />
            </Emphasis>
          </h1>
          <Reveal onMount index={4}>
            <p className="max-w-prose-narrow text-lead text-muted-foreground">{content.lead}</p>
          </Reveal>
          <Reveal onMount index={5} className="flex flex-wrap gap-3 pt-1">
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
          className="relative mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none lg:pl-8"
        >
          {/* tape-measure strip beside the arch */}
          <div
            aria-hidden="true"
            className="absolute top-[12%] bottom-[18%] -left-2 hidden w-5 bg-ruler-y text-brand/35 sm:block lg:left-0"
          />
          <figure className="flex flex-col gap-4">
            <PortraitFrame
              image={content.portrait}
              monogram={content.monogram}
              priority
              sizes="(min-width: 1024px) 36vw, (min-width: 640px) 28rem, 90vw"
            />
            <figcaption className="flex items-baseline justify-between gap-4 border-t border-foreground/15 pt-3">
              <span className="font-display text-h3 font-normal text-foreground">
                {content.caption.name}
              </span>
              <span className="text-small font-semibold text-muted-foreground">
                {content.caption.role}
              </span>
            </figcaption>
          </figure>
          <div className="absolute bottom-20 -left-4 flex items-center gap-3 rounded-xl border bg-card/95 px-5 py-4 shadow-card backdrop-blur sm:-left-10">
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
