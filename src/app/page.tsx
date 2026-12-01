import AskAgent from '@/components/AskAgent';
import Contact from '@/components/Contact';
import FieldNotes from '@/components/FieldNotes';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Route from '@/components/Route';
import Shipped from '@/components/Shipped';
import Ticker from '@/components/Ticker';
import { getContent } from '@/lib/content/store';
import { siteUrl } from '@/lib/site';

// All text comes from the content published at /admin (built from the résumé).
export default async function Home() {
  const { profile, projects, career, prompts } = await getContent();

  // Structured data so search engines know this page is about a person.
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: profile.tagline,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-a1 px-4 py-2 text-sm font-semibold text-on1 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header profile={profile} />
      <Ticker words={profile.ticker} />
      <main id="main">
        <div id="top">
          <Hero profile={profile} current={career.at(-1)} />
        </div>
        <AskAgent prompts={prompts} />
        <Shipped projects={projects} />
        <Route stops={career} openToWork={profile.openToWork} />
        <FieldNotes />
      </main>
      <Contact profile={profile} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
