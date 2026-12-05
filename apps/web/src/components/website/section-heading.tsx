import { cn } from '@/lib/utils';

type SectionHeadingProps = {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: 'start' | 'center';
  /** Use inside bg-inverse bands. */
  inverse?: boolean;
  className?: string;
  id?: string;
};

/** Eyebrow + serif title + optional lead, used at the top of sections. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'start',
  inverse = false,
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex max-w-prose-narrow flex-col gap-4',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      {eyebrow && (
        <p className={cn('text-eyebrow uppercase', inverse ? 'text-inverse-brand' : 'text-brand')}>
          {eyebrow}
        </p>
      )}
      <h2 id={id} className={cn('text-h2', inverse && 'text-inverse-foreground')}>
        {title}
      </h2>
      {lead && (
        <p
          className={cn(
            'text-lead',
            inverse ? 'text-inverse-muted-foreground' : 'text-muted-foreground',
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
