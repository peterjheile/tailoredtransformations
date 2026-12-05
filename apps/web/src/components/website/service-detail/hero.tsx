import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { consultHref, serviceNumber } from '@/content/services';
import type { ServicesPageContent } from '@/content/services-page';
import type { Service } from '@/content/types';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Container } from '../section';
import { SplitWords } from '../split-words';
import { Swatch } from '../swatch';

type Props = { service: Service; index: number; content: ServicesPageContent['detail'] };

/** Service page hero: breadcrumb, numbered title with the last word underlined, its swatch. */
export function ServiceHero({ service, index, content }: Props) {
  // the last word of the title gets the italic + drawn underline
  const words = service.title.trim().split(/\s+/);
  const last = words.pop() ?? '';
  const lead = words.join(' ');
  const leadWords = words.length;
  const number = serviceNumber(service);

  return (
    <section
      aria-labelledby="service-title"
      className="relative isolate overflow-hidden bg-(image:--gradient-hero) pt-10 pb-section sm:pt-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.07] mix-blend-multiply"
      />

      <Container size="wide" className="flex flex-col gap-section-sm">
        <Reveal onMount>
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-small text-muted-foreground">
              <li>
                <Link
                  href="/services"
                  className="font-semibold text-muted-foreground no-underline transition-colors duration-(--duration-fast) hover:text-foreground"
                >
                  {content.breadcrumbLabel}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li aria-current="page" className="font-semibold text-foreground">
                {service.shortTitle}
              </li>
            </ol>
          </nav>
        </Reveal>

        <div className="grid items-center gap-y-section-sm lg:grid-cols-12 lg:gap-x-12">
          <div className="flex flex-col gap-7 lg:col-span-7">
            <Reveal onMount>
              <p className="flex items-center gap-3 text-eyebrow text-brand uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-brand" />
                {content.numberPrefix} {number}
              </p>
            </Reveal>
            <h1 id="service-title" className="text-display">
              {lead && (
                <>
                  <SplitWords text={lead} delay={0.1} />{' '}
                </>
              )}
              <Emphasis onMount delay={0.2 + leadWords * 0.08 + 0.5}>
                <SplitWords text={last} delay={0.1 + leadWords * 0.08} />
              </Emphasis>
            </h1>
            <Reveal onMount index={4} className="flex max-w-prose-narrow flex-col gap-4">
              <p className="text-lead text-foreground">{service.tagline}</p>
              <p className="text-body text-muted-foreground">{service.summary}</p>
            </Reveal>
            <Reveal onMount index={5} className="flex flex-wrap gap-3 pt-1">
              <CtaLink href={consultHref(service)} arrow>
                {content.ctaConsult}
              </CtaLink>
              <CtaLink href="/services" tone="secondary">
                {content.ctaAll}
              </CtaLink>
            </Reveal>
          </div>

          <Reveal
            onMount
            index={2}
            className="relative mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none lg:pl-8"
          >
            <div
              aria-hidden="true"
              className="absolute top-[10%] bottom-[16%] -left-2 hidden w-5 bg-ruler-y text-brand/35 sm:block lg:left-0"
            />
            <Swatch
              index={index}
              icon={service.icon}
              number={`${content.numberPrefix} ${number}`}
              label={service.shortTitle}
              image={service.image}
              priority
              sizes="(min-width: 1024px) 35vw, (min-width: 640px) 28rem, 24rem"
              className="aspect-[4/3] w-full shadow-lift sm:aspect-[4/5]"
            />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
