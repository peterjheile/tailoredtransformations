import type { HomeContent } from '@/content/home';
import { CtaLink } from '../cta-link';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

export function ClosingCta({ content }: { content: HomeContent['closingCta'] }) {
  return (
    <Section tone="inverse" aria-labelledby="closing-title" className="relative overflow-hidden">
      {/* Soft apricot glow, decorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-96 left-1/2 size-144 -translate-x-1/2 rounded-full bg-highlight/10 blur-3xl"
      />
      <Container className="relative">
        <Reveal className="mx-auto flex max-w-prose-narrow flex-col items-center gap-5 text-center">
          <h2 id="closing-title" className="text-h1 text-inverse-foreground">
            {content.title}
          </h2>
          <p className="text-lead text-inverse-muted-foreground">{content.body}</p>
          <CtaLink href={content.cta.href} tone="highlight" arrow className="mt-3">
            {content.cta.label}
          </CtaLink>
        </Reveal>
      </Container>
    </Section>
  );
}
