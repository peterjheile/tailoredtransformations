import type { ContactPageContent } from '@/content/contact';
import type { InquiryAction } from '@/lib/inquiry-schema';
import { Emphasis } from '../emphasis';
import { Reveal } from '../reveal';
import { Container } from '../section';
import { SplitWords } from '../split-words';
import { TapeMeasure } from '../tape-measure';
import { ContactForm } from './contact-form';
import { DirectLines } from './direct-lines';
import type { ServiceOption } from './service-picker';

type Props = {
  content: ContactPageContent;
  services: ServiceOption[];
  action: InquiryAction;
  email: string;
  numberPrefix: string;
};

/**
 * Contact hero: editorial headline, then the form on a "fitting card" with a
 * tailor's tape across its top, beside the direct lines on a garment label.
 */
export function ContactHero({ content, services, action, email, numberPrefix }: Props) {
  const { hero } = content;
  const titleWords = hero.title.split(' ').length;

  return (
    <section
      aria-labelledby="contact-hero-title"
      className="relative isolate overflow-x-clip bg-(image:--gradient-hero) pt-section-sm pb-section"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.07] mix-blend-multiply"
      />

      <Container size="wide">
        <div className="grid gap-y-7 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <div className="flex flex-col gap-7 lg:col-span-8">
            <Reveal onMount>
              <p className="flex items-center gap-3 text-eyebrow text-brand uppercase">
                <span aria-hidden="true" className="h-px w-10 bg-brand" />
                {hero.eyebrow}
              </p>
            </Reveal>
            <h1 id="contact-hero-title" className="text-display">
              <SplitWords text={hero.title} delay={0.1} />{' '}
              <Emphasis onMount delay={0.2 + titleWords * 0.08 + 0.5}>
                <SplitWords text={hero.titleEmphasis} delay={0.1 + titleWords * 0.08} />
              </Emphasis>
            </h1>
          </div>
          <Reveal
            onMount
            index={4}
            className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-3"
          >
            <p className="text-lead text-muted-foreground">{hero.lead}</p>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-background/70 px-4 py-2 text-small font-semibold backdrop-blur">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />
                <span className="relative size-2 rounded-full bg-success" />
              </span>
              {hero.responseTime}
            </p>
          </Reveal>
        </div>

        <div className="mt-section-sm grid items-start gap-stack lg:grid-cols-12 lg:gap-x-12">
          {/* the fitting card */}
          <Reveal onMount index={6} className="relative lg:col-span-8">
            <TapeMeasure
              onMount
              className="absolute -top-4 right-6 left-6 z-10 -rotate-1 sm:right-10 sm:left-10"
            />
            <div className="relative rounded-2xl bg-card text-card-foreground shadow-lift">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-border"
              />
              <div className="relative px-6 pt-14 pb-10 sm:px-10 lg:px-14 lg:pt-16 lg:pb-14">
                <ContactForm
                  action={action}
                  services={services}
                  content={content.form}
                  success={content.success}
                  email={email}
                  numberPrefix={numberPrefix}
                />
              </div>
            </div>
          </Reveal>

          {/* the garment label: direct lines */}
          <Reveal
            onMount
            index={7}
            className="lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:col-span-4"
          >
            <DirectLines content={content.direct} />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
