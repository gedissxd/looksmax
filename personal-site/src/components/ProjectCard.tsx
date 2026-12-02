import Image from "next/image";
import type { Project } from "@/data/site";
import { ArrowUpRightIcon, GitHubIcon } from "./Icons";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article
      data-reveal
      style={{ "--reveal-delay": `${(index % 2) * 90}ms` } as React.CSSProperties}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-elevated transition duration-300 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-[0_24px_60px_-24px] hover:shadow-accent/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-bg">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-2 text-muted">{project.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech used">
          {project.tech.map((t) => (
            <li key={t} className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent-text">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex gap-3 pt-6">
          {project.live ? (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-strong px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
            >
              Live <span className="sr-only">site for {project.title} (opens in a new tab)</span>
              <ArrowUpRightIcon />
            </a>
          ) : null}
          {project.code ? (
            <a
              href={project.code}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:border-accent"
            >
              <GitHubIcon width={16} height={16} />
              Code <span className="sr-only">for {project.title} (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
