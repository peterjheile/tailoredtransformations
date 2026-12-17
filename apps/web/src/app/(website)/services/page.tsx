import type { Metadata } from 'next';
import { ClosingInvite } from '@/components/website/closing-invite';
import { ClientsBand } from '@/components/website/services/clients-band';
import { FitGuide } from '@/components/website/services/fit-guide';
import { ServicesHero } from '@/components/website/services/hero';
import { ServiceIndex } from '@/components/website/services/service-index';
import { WaysToWork } from '@/components/website/services/ways-to-work';
import { getServices, serviceHref } from '@/content/services';
import { servicesPage } from '@/content/services-page';
import { site } from '@/content/site';
import { jsonLd } from '@/lib/json-ld';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: servicesPage.meta.title,
  description: servicesPage.meta.description,
  alternates: { canonical: '/services' },
};

async function ServicesIntroduction() {
  const services = await getServices();

  const servicesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: servicesPage.meta.title,
    itemListElement: services.map((service, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        name: service.title,
        description: service.tagline,
        url: `${site.url}${serviceHref(service)}`,
        provider: {
          '@type': 'Organization',
          name: site.legalName,
          url: site.url,
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(servicesJsonLd),
        }}
      />

      <ServicesHero
        content={servicesPage.hero}
        services={services}
        numberPrefix={servicesPage.detail.numberPrefix}
      />
    </>
  );
}

async function ServicesContent() {
  const services = await getServices();

  return (
    <>
      <ServiceIndex
        content={servicesPage.index}
        services={services}
        numberPrefix={servicesPage.detail.numberPrefix}
      />

      <FitGuide content={servicesPage.fit} services={services} />

      <WaysToWork content={servicesPage.ways} services={services} />
    </>
  );
}

export default function ServicesPage() {
  return (
    <>
      <Suspense fallback={null}>
        <ServicesIntroduction />
      </Suspense>

      <ClientsBand content={servicesPage.clients} />

      <Suspense fallback={null}>
        <ServicesContent />
      </Suspense>

      <ClosingInvite id="services-closing-title" {...servicesPage.closing} />
    </>
  );
}
