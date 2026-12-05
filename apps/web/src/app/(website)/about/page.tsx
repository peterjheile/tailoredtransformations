import type { Metadata } from 'next';
import { Approach } from '@/components/website/about/approach';
import { Career } from '@/components/website/about/career';
import { AboutClosing } from '@/components/website/about/closing';
import { ExpertiseBand } from '@/components/website/about/expertise-band';
import { AboutHero } from '@/components/website/about/hero';
import { Numbers } from '@/components/website/about/numbers';
import { Story } from '@/components/website/about/story';
import { about } from '@/content/about';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: about.meta.title,
  description: about.meta.description,
  alternates: { canonical: '/about' },
};

/** schema.org Person for Rod, so search engines can connect him to the business. */
const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: about.person.name,
  jobTitle: about.person.jobTitle,
  knowsAbout: about.person.knowsAbout,
  url: `${site.url}/about`,
  sameAs: [site.social.linkedin],
  worksFor: { '@type': 'Organization', name: site.legalName, url: site.url },
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // escape "<" so the JSON can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
      />
      <AboutHero content={about.hero} />
      <ExpertiseBand content={about.expertise} />
      <Story content={about.story} />
      <Numbers content={about.numbers} />
      <Career content={about.career} />
      <Approach content={about.approach} />
      <AboutClosing content={about.closing} />
    </>
  );
}
