import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const tones = {
  /** Spruce button: the main call to action on light grounds. */
  primary: '',
  /** Quiet outline next to a primary button. */
  secondary: 'bg-transparent border-foreground/20 hover:bg-foreground/5 hover:text-foreground',
  /** Apricot button for bg-inverse bands, where spruce would disappear. */
  highlight: 'bg-highlight text-highlight-foreground hover:bg-highlight/90',
} as const;

type CtaLinkProps = Omit<React.ComponentProps<typeof Link>, 'href'> & {
  href: string;
  tone?: keyof typeof tones;
  arrow?: boolean;
};

/**
 * A link styled as a shadcn button. Built on `buttonVariants`, so it works
 * whichever shadcn primitive base (Radix or Base UI) the project uses.
 * External links open in a new tab.
 */
export function CtaLink({
  href,
  tone = 'primary',
  arrow = false,
  className,
  children,
  ...props
}: CtaLinkProps) {
  const external = /^https?:\/\//.test(href);
  return (
    <Link
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        buttonVariants({ variant: tone === 'secondary' ? 'outline' : 'default', size: 'lg' }),
        'group h-12 rounded-full px-6 text-body font-semibold shadow-none transition-colors duration-(--duration-base) ease-brand',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          className="transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-0.5"
        />
      )}
    </Link>
  );
}
