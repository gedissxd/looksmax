import { site } from "@/data/site";
import { Section } from "./Section";

export function Experience() {
  return (
    <Section id="experience" eyebrow="04 · Experience" title="Where I've been">
      <ol className="relative max-w-3xl border-l border-line">
        {site.experience.map((item) => (
          <li key={`${item.org}-${item.period}`} data-reveal className="relative pb-10 pl-8 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute -left-[5px] top-2 size-[9px] rounded-full bg-accent ring-4 ring-bg"
            />
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{item.period}</p>
            <h3 className="mt-1.5 text-lg font-semibold">
              {item.role} <span className="font-normal text-muted">· {item.org}</span>
            </h3>
            <p className="mt-2 text-fg/85">{item.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
