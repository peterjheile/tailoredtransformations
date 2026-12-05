import type { HomeContent } from '@/content/home';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';

export function Intro({ content }: { content: HomeContent['intro'] }) {
  return (
    <Section aria-labelledby="intro-title">
      <Container className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
        <Reveal className="flex flex-col gap-4 lg:col-span-6">
          <p className="text-eyebrow text-brand uppercase">{content.eyebrow}</p>
          <h2 id="intro-title" className="text-h2">
            {content.statement}
          </h2>
        </Reveal>
        <Reveal index={1} className="flex flex-col gap-5 lg:col-span-5 lg:col-start-8 lg:pt-10">
          {content.body.map((p) => (
            <p key={p} className="text-lead text-muted-foreground">
              {p}
            </p>
          ))}
        </Reveal>
      </Container>
    </Section>
  );
}
