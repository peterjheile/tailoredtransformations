import type { ServicesPageContent } from '@/content/services-page';
import { Marquee } from '../marquee';

/** Endless band of the kinds of clients served, under the hero. */
export function ClientsBand({ content }: { content: ServicesPageContent['clients'] }) {
  return (
    <div className="border-y border-border bg-background py-6 sm:py-8">
      <Marquee items={content.items} label={content.label} />
    </div>
  );
}
