import type { Metadata } from "next";
import Link from "next/link";
import { GuideDiagram } from "@/components/GuideDiagram";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = { title: "Guides | Looksmax" };

export default function GuidesPage() {
  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="display text-6xl sm:text-7xl">Guides</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Short, practical how-tos for the things your plan asks you to do. Each takes a few minutes to read.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/guides/${g.slug}`}
              className="group flex h-full flex-col border border-line bg-surface transition hover:border-primary hover:shadow-glow"
            >
              <div className="border-b border-line bg-surface-2 p-4">
                <GuideDiagram kind={g.diagram} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-bold leading-snug">{g.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{g.summary}</p>
                <p className="mt-4 text-xs font-semibold text-muted">{g.minutes} min read</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
