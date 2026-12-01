import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideDiagram } from "@/components/GuideDiagram";
import { GUIDES, guideBySlug } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = guideBySlug((await params).slug);
  return { title: guide ? `${guide.title} | Looksmax` : "Guide | Looksmax", description: guide?.summary };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = guideBySlug((await params).slug);
  if (!guide) notFound();
  const others = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-2xl pt-8 sm:pt-12">
      <Link href="/guides" className="text-sm font-semibold text-link underline-offset-4 hover:underline">
        All guides
      </Link>
      <h1 className="display mt-3 text-5xl sm:text-6xl">{guide.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{guide.summary}</p>

      <figure className="mt-8 border border-line bg-surface p-5 sm:p-6">
        <GuideDiagram kind={guide.diagram} />
      </figure>

      {guide.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-2xl font-bold">{s.heading}</h2>
          {s.text?.map((t) => (
            <p key={t} className="mt-3 leading-relaxed">
              {t}
            </p>
          ))}
          {s.steps && (
            <ol className="mt-4 space-y-3">
              {s.steps.map((step, i) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-2 leading-relaxed">
                  <span className="display text-2xl text-link">{i + 1}</span>
                  <span className="pt-1">{step}</span>
                </li>
              ))}
            </ol>
          )}
          {s.points && (
            <ul className="mt-4 space-y-2.5">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 leading-relaxed">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 bg-scarlet" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div className="mt-12 border-l-4 border-primary bg-surface-2 p-5">
        <p className="font-semibold">Still unsure?</p>
        <p className="mt-1 text-sm text-muted">Ask Max about your situation. It knows your plan.</p>
        <Link
          href={`/coach?q=${encodeURIComponent(`I just read the guide "${guide.title}". How does it apply to me?`)}`}
          className="mt-3 inline-block bg-primary px-5 py-2.5 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
        >
          Ask Max
        </Link>
      </div>

      <nav aria-label="More guides" className="mt-12 border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-muted">More guides</h2>
        <ul className="mt-3 space-y-2">
          {others.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="font-semibold text-link underline-offset-4 hover:underline">
                {g.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
