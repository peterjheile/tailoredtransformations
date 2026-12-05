import Link from 'next/link';
import { notFoundPage } from '@/content/not-found';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Container } from '../section';
import { SplitWords } from '../split-words';
import { ExhibitMatrix } from './exhibit-matrix';
import { RequestedPath } from './requested-path';

/**
 * The 404 page body. Used by app/not-found.tsx (unknown URLs, wrapped in
 * the site header and footer) and app/(website)/not-found.tsx (notFound()
 * from a public page, e.g. an unknown service slug, inside the site layout).
 */
export function NotFoundView() {
  const { hero, exhibit } = notFoundPage;
  const titleWords = hero.title.split(' ').length;
  const [helpBefore, helpAfter] = hero.help.split('{link}');

  return (
    <section
      aria-labelledby="not-found-title"
      className="relative isolate flex min-h-[calc(100svh-var(--header-height))] flex-col justify-center overflow-x-clip bg-(image:--gradient-hero) py-section-sm"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.07] mix-blend-multiply"
      />

      <Container size="wide">
        <div className="grid items-center gap-y-section-sm lg:grid-cols-12 lg:gap-x-16">
          <div className="flex flex-col items-start gap-7 lg:col-span-7">
            <Reveal onMount>
              <p className="flex items-center gap-3 text-eyebrow text-brand uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-brand" />
                {hero.eyebrow}
              </p>
            </Reveal>

            <h1 id="not-found-title" className="text-display">
              <SplitWords text={hero.title} delay={0.1} />{' '}
              <Emphasis onMount delay={0.2 + titleWords * 0.08 + 0.5}>
                <SplitWords text={hero.titleEmphasis} delay={0.1 + titleWords * 0.08} />
              </Emphasis>
            </h1>

            <Reveal onMount index={4} className="flex max-w-prose-narrow flex-col gap-5">
              <p className="text-lead text-muted-foreground">{hero.lead}</p>
              <RequestedPath label={hero.requestedLabel} />
            </Reveal>

            <Reveal onMount index={5} className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-3">
                <CtaLink href={hero.primary.href}>{hero.primary.label}</CtaLink>
                <CtaLink href={hero.secondary.href} tone="secondary" arrow>
                  {hero.secondary.label}
                </CtaLink>
              </div>
              <p className="text-small text-muted-foreground">
                {helpBefore}
                <Link
                  href={hero.helpLink.href}
                  className="font-semibold text-brand underline decoration-highlight decoration-2 hover:text-foreground"
                >
                  {hero.helpLink.label}
                </Link>
                {helpAfter}
              </p>
            </Reveal>
          </div>

          <Reveal onMount index={3} className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            <ExhibitMatrix content={exhibit} />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
