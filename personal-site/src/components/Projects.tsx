import { site } from "@/data/site";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

export function Projects() {
  return (
    <Section
      id="projects"
      eyebrow="02 · Projects"
      title="Selected work"
      intro="A few things I've designed, built and shipped recently."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {site.projects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}
      </div>
    </Section>
  );
}
