import type { ReactNode } from "react";

type Props = {
  id: string;
  /** Small label above the heading, e.g. "02 · Projects". */
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

export function Section({ id, eyebrow, title, intro, children }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <header data-reveal className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text">{eyebrow}</p>
          <h2 id={headingId} className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            {title}
          </h2>
          {intro ? <p className="mt-4 text-lg text-muted">{intro}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}
