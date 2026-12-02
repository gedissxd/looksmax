import { site } from "@/data/site";
import { ArrowRightIcon } from "./Icons";
import { RotatingTagline } from "./RotatingTagline";

export function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative isolate overflow-hidden">
      {/* Decorative background: soft accent glow over a faint grid. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,var(--accent-soft),transparent)] dark:bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgb(124_92_255/0.22),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8">
        {site.available ? (
          <p className="mb-8 inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-elevated/70 px-3.5 py-1.5 text-sm text-muted backdrop-blur">
            <span className="animate-pulse-dot size-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Open to work · {site.location}
          </p>
        ) : null}

        <h1 className="font-display text-[clamp(3.25rem,11vw,8.5rem)] leading-[0.92] tracking-tight">
          {site.name}
        </h1>
        <p className="mt-5 font-mono text-sm uppercase tracking-[0.18em] text-muted">{site.role}</p>
        <p className="mt-8 max-w-2xl text-2xl leading-snug text-fg/90 sm:text-3xl">{site.pitch}</p>

        <p className="mt-6 text-lg text-muted">
          Currently into <RotatingTagline items={site.taglines} />
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href="#projects"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent-strong px-6 font-medium text-white shadow-[0_8px_30px_-8px] shadow-accent/60 transition hover:-translate-y-0.5 hover:brightness-110"
          >
            See my work
            <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            href="#contact"
            className="inline-flex h-12 items-center rounded-full border border-line bg-elevated/60 px-6 font-medium text-fg backdrop-blur transition hover:-translate-y-0.5 hover:border-accent"
          >
            Contact me
          </a>
        </div>
      </div>
    </section>
  );
}
