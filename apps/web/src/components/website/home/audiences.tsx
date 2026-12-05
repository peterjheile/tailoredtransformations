import type { HomeContent } from '@/content/home';
import { Icon } from '../icon';
import { Reveal } from '../reveal';
import { Container, Section } from '../section';
import { SectionHeading } from '../section-heading';

export function Audiences({ content }: { content: HomeContent['audiences'] }) {
  return (
    <Section aria-labelledby="audiences-title">
      <Container className="grid gap-stack lg:grid-cols-12 lg:gap-x-12">
        <Reveal className="lg:col-span-4">
          <SectionHeading
            id="audiences-title"
            eyebrow={content.eyebrow}
            title={content.title}
            className="lg:sticky lg:top-28"
          />
        </Reveal>
        <ul className="grid gap-x-10 gap-y-2 sm:grid-cols-2 lg:col-span-8">
          {content.items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title}
              index={i}
              className="flex h-full flex-col gap-3 border-t border-border pt-6 pb-8"
            >
              <span className="grid size-11 place-items-center rounded-full bg-highlight-subtle text-highlight-subtle-foreground">
                <Icon name={item.icon} className="size-5" />
              </span>
              <h3 className="text-h4">{item.title}</h3>
              <p className="text-body text-muted-foreground">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
