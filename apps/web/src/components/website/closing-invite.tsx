import type { Cta } from '@/content/types';
import { ConcentricArcs } from './concentric-arcs';
import { CtaLink } from './cta-link';
import { Icon } from './icon';
import { Emphasis } from './emphasis';
import { Reveal } from './reveal';
import { Container, Section } from './section';

type Props = {
  id: string;
  title: string;
  titleEmphasis: string;
  body: string;
  ctas: readonly Cta[];
};

/**
 * Closing invitation: a dawn band under nested arches, with the title's
 * last word underlined. Used by /services and /services/[slug]; the same
 * look as the About page's closing, so that one can switch to this later.
 */
export function ClosingInvite({ id, title, titleEmphasis, body, ctas }: Props) {
  return (
    <Section tone="dawn" aria-labelledby={id} className="relative isolate overflow-hidden pb-0">
      <Container className="relative flex flex-col items-center">
        <div className="relative w-full max-w-4xl">
          <ConcentricArcs
            arch
            rings={5}
            className="absolute inset-x-0 bottom-0 -z-10 mx-auto aspect-square w-full text-brand/25"
          />
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 pt-[18%] pb-section text-center">
            <h2 id={id} className="text-h1">
              {title} <Emphasis>{titleEmphasis}</Emphasis>
            </h2>
            <p className="max-w-prose-narrow text-lead text-muted-foreground">{body}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {ctas.map((cta) => (
                <CtaLink
                  key={cta.href}
                  href={cta.href}
                  tone={cta.variant === 'secondary' ? 'secondary' : 'primary'}
                  arrow={cta.variant !== 'secondary'}
                >
                  {cta.icon && <Icon name={cta.icon} className="size-4" />}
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
