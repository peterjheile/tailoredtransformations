import { cn } from '@/lib/utils';

type MarqueeProps = {
  items: readonly string[];
  /** Accessible name for the list. */
  label: string;
  className?: string;
};

/**
 * Slow, endless band of words with apricot stars between them.
 * Pauses on hover; stops under reduced motion. The first copy is the real
 * list, the second only makes the loop seamless and is hidden from
 * assistive tech.
 */
export function Marquee({ items, label, className }: MarqueeProps) {
  return (
    <div className={cn('relative flex overflow-hidden', className)}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        <MarqueeList items={items} aria-label={label} />
        <MarqueeList items={items} aria-hidden="true" />
      </div>
      {/* soft fade at both edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-background to-transparent sm:w-32"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-background to-transparent sm:w-32"
      />
    </div>
  );
}

function MarqueeList({
  items,
  ...props
}: { items: readonly string[] } & React.ComponentProps<'ul'>) {
  return (
    <ul className="flex shrink-0 items-center" {...props}>
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-6 font-display text-h2 whitespace-nowrap text-foreground italic sm:px-10">
            {item}
          </span>
          <Star />
        </li>
      ))}
    </ul>
  );
}

function Star() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-highlight">
      <path
        d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
