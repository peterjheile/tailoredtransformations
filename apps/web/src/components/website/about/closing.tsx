import type { AboutContent } from '@/content/about';
import { ConcentricArcs } from '../concentric-arcs';
import { CtaLink } from '../cta-link';
import { Emphasis } from '../emphasis';
import { Icon } from '../icon';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

/** Closing invitation under nested arches that echo the hero portrait. */
export function AboutClosing({ content }: { content: AboutContent['closing'] }) {
  return (
    <Section
      tone="dawn"
      aria-labelledby="about-closing-title"
      className="relative isolate overflow-hidden pb-0"
    >
      <Container className="relative flex flex-col items-center">
        <div className="relative w-full max-w-4xl">
          <ConcentricArcs
            arch
            rings={5}
            className="absolute inset-x-0 bottom-0 -z-10 mx-auto aspect-square w-full text-brand/25"
          />
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 pt-[18%] pb-section text-center">
            <h2 id="about-closing-title" className="text-h1">
              {content.title} <Emphasis>{content.titleEmphasis}</Emphasis>
            </h2>
            <p className="max-w-prose-narrow text-lead text-muted-foreground">{content.body}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {content.ctas.map((cta) => (
                <CtaLink
                  key={cta.href}
                  href={cta.href}
                  tone={cta.variant === 'secondary' ? 'secondary' : 'primary'}
                  arrow={cta.variant !== 'secondary'}
                >
                  {'icon' in cta && cta.icon && <Icon name={cta.icon} className="size-4" />}
                  {cta.label}
                </CtaLink>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
