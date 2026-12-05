import type { ContactPageContent, DirectLine } from '@/content/contact';
import { site } from '@/content/site';
import { Icon } from '../icon';

const linkClass =
  'font-semibold text-inverse-foreground no-underline decoration-inverse-brand decoration-2 underline-offset-4 transition-colors duration-(--duration-fast) hover:text-inverse-brand hover:underline';

/** What one row shows, from site.ts. Rows without a value (e.g. no scheduling link) are skipped. */
function lineValue(line: DirectLine): { text: string; href?: string; external?: boolean } | null {
  const c = site.contact;
  switch (line.kind) {
    case 'email':
      return c.email ? { text: c.email, href: `mailto:${c.email}` } : null;
    case 'phone':
      return c.phone ? { text: c.phone, href: `tel:${c.phone.replace(/[^\d+]/g, '')}` } : null;
    case 'linkedin':
      return site.social.linkedin
        ? { text: line.linkText ?? line.label, href: site.social.linkedin, external: true }
        : null;
    case 'scheduling':
      return c.schedulingUrl
        ? { text: line.linkText ?? line.label, href: c.schedulingUrl, external: true }
        : null;
    case 'location':
      return c.location ? { text: c.location } : null;
    case 'hours':
      return c.hours ? { text: c.hours } : null;
  }
}

/**
 * Direct contact details on a woven garment label: deep spruce cloth,
 * stitched border, pinking-shear bottom edge.
 */
export function DirectLines({ content }: { content: ContactPageContent['direct'] }) {
  const rows = content.lines.flatMap((line) => {
    const value = lineValue(line);
    return value ? [{ line, value }] : [];
  });

  return (
    <div className="edge-pinked relative isolate overflow-hidden rounded-t-2xl bg-inverse pb-(--pinked-size) text-inverse-foreground shadow-lift">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-25 mix-blend-overlay"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 bottom-6 rounded-xl border border-dashed border-inverse-foreground/25"
      />
      <div className="flex flex-col gap-4 px-8 pt-9 pb-10 sm:px-10">
        <h2 className="text-h3 font-normal text-inverse-foreground">{content.title}</h2>
        <ul className="flex flex-col">
          {rows.map(({ line, value }) => (
            <li
              key={line.kind}
              className="flex items-start gap-4 border-t border-dashed border-inverse-border py-4 first:border-t-0"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-inverse-border text-inverse-brand">
                <Icon name={line.icon} className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-eyebrow font-normal text-inverse-muted-foreground uppercase">
                  {line.label}
                </span>
                {value.href ? (
                  <a
                    href={value.href}
                    className={`break-words ${linkClass}`}
                    {...(value.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {value.text}
                  </a>
                ) : (
                  <span className="text-inverse-foreground">{value.text}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
