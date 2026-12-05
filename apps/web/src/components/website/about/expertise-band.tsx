import type { AboutContent } from '@/content/about';
import { Marquee } from '../marquee';

/** Endless band of Rod's areas of experience, between hero and story. */
export function ExpertiseBand({ content }: { content: AboutContent['expertise'] }) {
  return (
    <div className="border-y border-border bg-background py-6 sm:py-8">
      <Marquee items={content.items} label={content.label} />
    </div>
  );
}
