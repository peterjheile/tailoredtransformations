import type { ServicesPageContent } from '@/content/services-page';
import { serviceNumber } from '@/content/services';
import type { Service } from '@/content/types';
import { CountUp } from '../count-up';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Container } from '../section';
import { SplitWords } from '../split-words';
import { Swatch } from '../swatch';
import { FanCard } from './fan-card';

type Props = { content: ServicesPageContent['hero']; services: Service[]; numberPrefix: string };

/** Services hero: word-reveal headline, count-up facts and a fanned swatch book. */
export function ServicesHero({ content, services, numberPrefix }: Props) {
  const titleWords = content.title.split(' ').length;
  const stats = [{ value: services.length, label: content.serviceCountLabel }, ...content.stats];
  const featuredServices = services.slice(0, 5);
  const mid = (featuredServices.length - 1) / 2;

  return (
    <section
      aria-labelledby="services-hero-title"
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
        <div
          className={`flex flex-col gap-7 ${
            featuredServices.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <Reveal onMount>
            <p className="flex items-center gap-3 text-eyebrow text-brand uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-brand" />
              {content.eyebrow}
            </p>
          </Reveal>
          <h1 id="services-hero-title" className="text-display">
            <SplitWords text={content.title} delay={0.1} />{' '}
            <Emphasis onMount delay={0.2 + titleWords * 0.08 + 0.5}>
              <SplitWords text={content.titleEmphasis} delay={0.1 + titleWords * 0.08} />
            </Emphasis>
          </h1>
          <Reveal onMount index={4}>
            <p className="max-w-prose-narrow text-lead text-muted-foreground">{content.lead}</p>
          </Reveal>
          <Reveal onMount index={5} className="flex flex-wrap gap-3 pt-1">
            {content.ctas
              .filter((cta) => services.length > 0 || cta.href !== '#fit')
              .map((cta) => (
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
          <Reveal onMount index={6}>
            <dl className="mt-4 grid max-w-xl grid-cols-3 border-t border-foreground/15 pt-6">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1 pr-4">
                  <dt className="order-2 text-small text-muted-foreground">{stat.label}</dt>
                  <dd className="order-1 font-display text-h1 text-brand">
                    <CountUp
                      value={stat.value}
                      suffix={'suffix' in stat ? stat.suffix : undefined}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* the swatch book: one cloth per service, fanned open */}
        <div
          aria-hidden="true"
          className="relative mx-auto aspect-[5/4] w-full max-w-64 sm:max-w-md lg:col-span-5 lg:max-w-none"
        >
          <div className="absolute inset-x-[8%] bottom-0 h-5 bg-ruler text-brand/35" />
          {/* The swatch book: up to five published services, fanned open. */}
          {featuredServices.length > 0 && (
            <div
              aria-hidden="true"
              className="relative mx-auto aspect-[5/4] w-full max-w-64 sm:max-w-md lg:col-span-5 lg:max-w-none"
            >
              <div className="absolute inset-x-[8%] bottom-0 h-5 bg-ruler text-brand/35" />

              {featuredServices.map((service, i) => (
                <FanCard key={service.slug} index={i} angle={(i - mid) * 11} shift={(i - mid) * 4}>
                  <Swatch
                    index={i}
                    size="sm"
                    number={`${numberPrefix} ${serviceNumber(service)}`}
                    image={service.image}
                    decorative
                    priority
                    sizes="(min-width: 1024px) 18vw, (min-width: 640px) 12rem, 7rem"
                    className="aspect-[3/4] w-full shadow-lift"
                  />
                </FanCard>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
