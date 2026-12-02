import { site } from "@/data/site";
import { getAllPosts } from "@/lib/posts";
import type { NavItem } from "./Header";

/** Sections that exist on the home page, in order. Empty sections drop out. */
export function getSections() {
  const hasExperience = site.experience.length > 0;
  const hasPosts = getAllPosts().length > 0;
  const ids = [
    "about",
    "projects",
    "skills",
    ...(hasExperience ? ["experience"] : []),
    ...(hasPosts ? ["writing"] : []),
    "contact",
  ];
  const labels: Record<string, string> = {
    about: "About",
    projects: "Projects",
    skills: "Skills",
    experience: "Experience",
    writing: "Writing",
    contact: "Contact",
  };
  const nav: NavItem[] = ids.map((id) => ({ href: `/#${id}`, label: labels[id] }));
  const eyebrow = (id: string) =>
    `${String(ids.indexOf(id) + 1).padStart(2, "0")} · ${labels[id]}`;
  return { nav, eyebrow, hasExperience, hasPosts };
}
