// Motion tokens for the `motion` library (JS needs numbers, not CSS vars).
// Mirrors the motion section of globals.css. Change both together.

export const ease = {
  brand: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  spring: [0.34, 1.4, 0.64, 1],
} as const;

export const duration = {
  fast: 0.15,
  base: 0.25,
  slow: 0.45,
  reveal: 0.7,
  /** Number count-ups (About page stats). */
  count: 1.6,
} as const;

export const stagger = 0.08;

/** Standard scroll-in reveal for sections and cards. */
export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-10% 0px' },
  transition: { duration: duration.reveal, ease: ease.brand },
} as const;
