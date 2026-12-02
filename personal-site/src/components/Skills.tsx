import { site } from "@/data/site";
import { Chip } from "./Chip";
import { Section } from "./Section";

export function Skills() {
  return (
    <Section id="skills" eyebrow="03 · Skills" title="What I work with">
      <div className="grid gap-6 md:grid-cols-3">
        {Object.entries(site.skills).map(([group, items], i) => (
          <div
            key={group}
            data-reveal
            style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
            className="rounded-3xl border border-line bg-elevated/60 p-6"
          >
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{group}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {items.map((skill) => (
                <Chip key={skill}>{skill}</Chip>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
