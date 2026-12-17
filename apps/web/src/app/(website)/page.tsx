import type { Metadata } from 'next';
import { Audiences } from '@/components/website/home/audiences';
import { ClosingCta } from '@/components/website/home/closing-cta';
import { Founder } from '@/components/website/home/founder';
import { Hero } from '@/components/website/home/hero';
import { Intro } from '@/components/website/home/intro';
import { Process } from '@/components/website/home/process';
import { ServicesOverview } from '@/components/website/home/services-overview';
import { home } from '@/content/home';
import { getServices } from '@/content/services';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: home.meta.title,
  description: home.meta.description,
};

async function HomeServices() {
  const services = await getServices();

  return <ServicesOverview content={home.services} services={services} />;
}

export default function HomePage() {
  return (
    <>
      <Hero content={home.hero} />
      <Intro content={home.intro} />

      <Suspense fallback={null}>
        <HomeServices />
      </Suspense>

      <Audiences content={home.audiences} />
      <Founder content={home.founder} />
      <Process content={home.process} />
      <ClosingCta content={home.closingCta} />
    </>
  );
}
