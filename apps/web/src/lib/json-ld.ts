/**
 * Serialise structured data for a <script type="application/ld+json">.
 * Escapes "<" so the JSON can never close the script tag early.
 */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
