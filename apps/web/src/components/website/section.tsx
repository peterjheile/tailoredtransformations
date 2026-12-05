import { cn } from '@/lib/utils';

const tones = {
  plain: 'bg-background text-foreground',
  tint: 'bg-tint text-tint-foreground',
  dawn: 'bg-(image:--gradient-dawn) text-foreground',
  inverse: 'bg-inverse text-inverse-foreground',
} as const;

type SectionProps = React.ComponentProps<'section'> & {
  /** Background mood of the band. */
  tone?: keyof typeof tones;
  /** Vertical padding: full section rhythm or the smaller step. */
  spacing?: 'default' | 'sm' | 'none';
};

/** Full-width band. Put a <Container> inside. */
export function Section({
  tone = 'plain',
  spacing = 'default',
  className,
  ...props
}: SectionProps) {
  return (
    <section
      data-tone={tone}
      className={cn(
        tones[tone],
        spacing === 'default' && 'py-section',
        spacing === 'sm' && 'py-section-sm',
        className,
      )}
      {...props}
    />
  );
}

/** Centered content column with the site gutter. */
export function Container({
  size = 'wide',
  className,
  ...props
}: React.ComponentProps<'div'> & { size?: 'content' | 'wide' }) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-gutter',
        size === 'content' ? 'max-w-content' : 'max-w-wide',
        className,
      )}
      {...props}
    />
  );
}
