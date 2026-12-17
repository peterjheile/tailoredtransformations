import type { Metadata } from 'next';
import { ContactHero } from '@/components/website/contact/hero';
import { NextSteps } from '@/components/website/contact/next-steps';
import { contactPage } from '@/content/contact';
import { getServices, serviceNumber } from '@/content/services';
import { servicesPage } from '@/content/services-page';
import { site } from '@/content/site';
import { jsonLd } from '@/lib/json-ld';
import { submitInquiry } from './actions';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: contactPage.meta.title,
  description: contactPage.meta.description,
  alternates: { canonical: '/contact' },
};

async function ContactContent() {
  const services = await getServices();

  const options = services.map((s) => ({
    slug: s.slug,
    title: s.title,
    shortTitle: s.shortTitle,
    number: serviceNumber(s),
    image: s.image,
  }));

  return (
    <ContactHero
      content={contactPage}
      services={options}
      action={submitInquiry}
      email={site.contact.email}
      numberPrefix={servicesPage.detail.numberPrefix}
    />
  );
}

/**
 * /contact is fully static. The "?service=slug" preselect is read in the
 * browser by the form, so no searchParams (and no Suspense) are needed here.
 */
export default function ContactPage() {
  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: contactPage.meta.title,
    url: `${site.url}/contact`,
    mainEntity: {
      '@type': 'Organization',
      name: site.legalName,
      url: site.url,
      email: site.contact.email,
      telephone: site.contact.phone,
      sameAs: [site.social.linkedin],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer inquiries',
        email: site.contact.email,
        telephone: site.contact.phone,
        availableLanguage: 'English',
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(contactJsonLd) }}
      />
      <Suspense fallback={null}>
        <ContactContent />
      </Suspense>
      <NextSteps content={contactPage.next} />
    </>
  );
}
