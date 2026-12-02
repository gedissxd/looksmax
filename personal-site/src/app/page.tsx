import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { getSections } from "@/components/nav";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Writing } from "@/components/Writing";
import { site, siteUrl } from "@/data/site";
import { getAllPosts } from "@/lib/posts";

export default function Home() {
  const { nav, eyebrow, hasExperience, hasPosts } = getSections();

  // Structured data so search engines understand who the site is about.
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: siteUrl,
    jobTitle: site.role,
    email: `mailto:${site.contact.email}`,
    sameAs: site.socials.map((s) => s.href),
  };

  return (
    <>
      <Header items={nav} />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        {hasExperience ? <Experience /> : null}
        {hasPosts ? <Writing posts={getAllPosts()} eyebrow={eyebrow("writing")} /> : null}
        <Contact eyebrow={eyebrow("contact")} />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
