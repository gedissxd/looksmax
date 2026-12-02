import Image from "next/image";
import { site } from "@/data/site";
import { Section } from "./Section";

export function About() {
  return (
    <Section id="about" eyebrow="01 · About" title="A bit about me">
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div data-reveal className="relative mx-auto w-full max-w-sm md:mx-0">
          <div aria-hidden="true" className="absolute -inset-y-8 inset-x-0 -z-10 md:-inset-x-8 bg-[radial-gradient(closest-side,rgb(124_92_255/0.25),transparent)]" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-elevated">
            <Image
              src={site.photo.src}
              alt={site.photo.alt}
              fill
              sizes="(min-width: 768px) 384px, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div>
          <div data-reveal className="space-y-5 text-lg leading-relaxed text-fg/90">
            {site.bio.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <dl data-reveal className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {site.quickFacts.map((fact) => (
              <div key={fact.label} className="bg-elevated p-5">
                <dt className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{fact.label}</dt>
                <dd className="mt-1.5 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
