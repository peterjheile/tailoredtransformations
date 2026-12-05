import { cn } from '@/lib/utils';

type ConcentricArcsProps = {
  /** Number of rings. */
  rings?: number;
  /** Arches (open at the bottom) instead of full circles. */
  arch?: boolean;
  className?: string;
};

/**
 * Decorative line drawing of nested rings or arches, in currentColor.
 * Size and colour it with className (e.g. "size-96 text-brand/15").
 */
export function ConcentricArcs({ rings = 6, arch = false, className }: ConcentricArcsProps) {
  const step = 48 / rings;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      className={cn('pointer-events-none', className)}
    >
      {Array.from({ length: rings }, (_, i) => {
        const r = 50 - i * step;
        return arch ? (
          <path
            key={r}
            d={`M ${50 - r} 100 V 50 A ${r} ${r} 0 0 1 ${50 + r} 50 V 100`}
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ) : (
          <circle
            key={r}
            cx="50"
            cy="50"
            r={r}
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}
