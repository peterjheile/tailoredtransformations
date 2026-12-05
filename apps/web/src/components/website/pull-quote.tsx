import { cn } from '@/lib/utils';

type PullQuoteProps = {
  text: string;
  attribution?: string;
  className?: string;
};

/** Large italic serif quote with an oversized apricot quotation mark. */
export function PullQuote({ text, attribution, className }: PullQuoteProps) {
  return (
    <figure className={cn('relative', className)}>
      <span
        aria-hidden="true"
        className="absolute -top-[0.32em] -left-[0.06em] font-display text-numeral text-highlight select-none sm:-left-[0.42em]"
      >
        “
      </span>
      <blockquote className="relative font-display text-quote text-foreground italic">
        <p>{text}</p>
      </blockquote>
      {attribution && (
        <figcaption className="mt-5 flex items-center gap-3 text-small font-semibold text-muted-foreground">
          <span aria-hidden="true" className="h-px w-8 bg-highlight" />
          {attribution}
        </figcaption>
      )}
    </figure>
  );
}
