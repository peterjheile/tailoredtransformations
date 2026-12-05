import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClosingInvite } from '@/components/website/closing-invite';
import { ServiceApproach } from '@/components/website/service-detail/approach';
import { ServiceFitOutcomes } from '@/components/website/service-detail/fit-outcomes';
import { ServiceHero } from '@/components/website/service-detail/hero';
import { ServiceNeeds } from '@/components/website/service-detail/needs';
import { ServiceOfferings } from '@/components/website/service-detail/offerings';
import { OtherServices } from '@/components/website/service-detail/others';
import { consultHref, getService, getServices, serviceHref } from '@/content/services';
import { servicesPage } from '@/content/services-page';
import { site } from '@/content/site';
import { jsonLd } from '@/lib/json-ld';

/** Prerender published service pages at build time. */
export async function generateStaticParams() {
  const services = await getServices();

  if (services.length === 0) {
    return [{ slug: '__placeholder__' }];
  }

  return services.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<'/services/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: serviceHref(service) },
  };
}

export default async function ServiceDetailPage({ params }: PageProps<'/services/[slug]'>) {
  const { slug } = await params;
  const services = await getServices();
  const index = services.findIndex((s) => s.slug === slug);
  if (index === -1) notFound();
  const service = services[index];
  const { detail } = servicesPage;

  const others = services
    .map((s, i) => ({ service: s, index: i }))
    .filter(({ service: s }) => s.slug !== slug);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      description: service.summary,
      serviceType: service.title,
      url: `${site.url}${serviceHref(service)}`,
      audience: service.idealClients.map((name) => ({ '@type': 'Audience', audienceType: name })),
      provider: { '@type': 'Organization', name: site.legalName, url: site.url },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: detail.breadcrumbLabel,
          item: `${site.url}/services`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: service.title,
          item: `${site.url}${serviceHref(service)}`,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <ServiceHero service={service} index={index} content={detail} />
      <ServiceNeeds service={service} content={detail.needs} />
      <ServiceApproach service={service} content={detail.approach} />
      <ServiceOfferings service={service} content={detail.offerings} />
      <ServiceFitOutcomes service={service} content={detail.fit} />
      <OtherServices others={others} content={detail.others} numberPrefix={detail.numberPrefix} />
      <ClosingInvite
        id="service-closing-title"
        title={detail.closing.title}
        titleEmphasis={`${service.shortTitle.toLowerCase()}.`}
        body={detail.closing.body}
        ctas={[
          { label: detail.ctaConsult, href: consultHref(service), variant: 'primary' },
          { ...detail.closing.secondary, variant: 'secondary' },
        ]}
      />
    </>
  );
}
