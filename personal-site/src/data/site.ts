/**
 * All of the site's content lives in this file.
 *
 * Edit anything here and the page updates. You never need to touch a
 * component to change text, links, projects, skills or experience.
 *
 * Every value marked `TODO` is placeholder content. Search this file for
 * "TODO" to find what is left to replace.
 */

export type Project = {
  title: string;
  /** One sentence. */
  description: string;
  tech: string[];
  /** Path inside /public, e.g. "/images/projects/my-app.webp". 16:10 works best. */
  image: string;
  imageAlt: string;
  /** Leave out (or set to undefined) to hide the button. */
  live?: string;
  code?: string;
};

export type ExperienceItem = {
  role: string;
  org: string;
  /** Free text, e.g. "2024 – now" or "Sep 2023 – Jun 2024". */
  period: string;
  description: string;
};

export type SocialKind = "github" | "linkedin" | "x" | "instagram";

export const site = {
  // ── Basics ────────────────────────────────────────────────────────────────
  name: "Jonas Petrauskas", // TODO: your name
  /** Shown in the nav and favicon. */
  initials: "JP", // TODO: your initials
  role: "Full-stack developer and student in Vilnius", // TODO
  pitch: "I build fast, clean web apps people actually enjoy using.", // TODO
  /** The animated tagline in the hero cycles through these. */
  taglines: [
    // TODO: your own short phrases
    "Next.js & TypeScript",
    "Clean, accessible UI",
    "APIs that don't fall over",
    "Shipping side projects",
  ],
  /** Used for the sitemap, canonical URL and Open Graph image. On Vercel the
   *  production URL is detected automatically; this is the fallback. */
  url: "https://example.com", // TODO: your domain
  location: "Vilnius, Lithuania", // TODO
  timezone: "EET (UTC+2)", // TODO
  /** Set to false to hide the "Open to work" badge in the hero. */
  available: true, // TODO

  // ── About ─────────────────────────────────────────────────────────────────
  bio: [
    // TODO: 2–3 sentences, one paragraph per string
    "I'm a computer science student at Vilnius University who spends most evenings turning ideas into small, polished web apps. I care about the details that make software feel fast: snappy interfaces, sensible defaults and pages that load before you notice.",
    "Lately I've been building with Next.js, TypeScript and Postgres, and I'm looking for an internship or junior role on a product team that ships often.",
  ],
  photo: {
    src: "/images/me.webp", // TODO: replace with your photo (portrait, ~800×1000)
    alt: "Portrait of Jonas Petrauskas", // TODO
  },
  quickFacts: [
    // TODO
    { label: "Focus", value: "Full-stack web, design systems" },
    { label: "Interests", value: "Cycling, film photography, chess" },
    { label: "Currently learning", value: "Rust and WebGPU" },
    { label: "Based in", value: "Vilnius · EET (UTC+2)" },
  ],

  // ── Projects ──────────────────────────────────────────────────────────────
  projects: [
    {
      title: "Looksmax",
      description:
        "A free 30-day glow-up planner with a daily checklist, progress tracking and an AI coach, all saved on the device.",
      tech: ["Next.js", "TypeScript", "Tailwind CSS", "Gemini API"],
      image: "/images/projects/looksmax.webp",
      imageAlt: "Looksmax landing page with a 30-day progress grid on day 17",
      live: "https://looksmax-zeta.vercel.app",
      code: "https://github.com/gedissxd/looksmax",
    },
    {
      // TODO: placeholder project
      title: "Stotelė",
      description:
        "Live Vilnius bus and trolleybus arrivals on one screen, installable as an offline-friendly PWA.",
      tech: ["React", "TypeScript", "Service Workers", "GTFS"],
      image: "/images/projects/stotele.webp",
      imageAlt: "Stotelė departure board showing the next buses at a stop",
      live: "https://example.com", // TODO
      code: "https://github.com/your-username/stotele", // TODO
    },
    {
      // TODO: placeholder project
      title: "Splitly",
      description:
        "Shared expenses for flatmates: snap a receipt, split it fairly and settle up in one tap.",
      tech: ["Next.js", "Postgres", "Prisma", "Stripe"],
      image: "/images/projects/splitly.webp",
      imageAlt: "Splitly dashboard with balances between three flatmates",
      live: "https://example.com", // TODO
      code: "https://github.com/your-username/splitly", // TODO
    },
    {
      // TODO: placeholder project
      title: "Inkwell",
      description:
        "A keyboard-first Markdown notes app with instant full-text search that runs entirely in the browser.",
      tech: ["Svelte", "IndexedDB", "Web Workers"],
      image: "/images/projects/inkwell.webp",
      imageAlt: "Inkwell editor with a note open beside the search sidebar",
      code: "https://github.com/your-username/inkwell", // TODO
    },
  ] satisfies Project[],

  // ── Skills (shown as chips, grouped) ──────────────────────────────────────
  skills: {
    // TODO
    Languages: ["TypeScript", "JavaScript", "Python", "SQL", "HTML", "CSS"],
    Frameworks: ["React", "Next.js", "Node.js", "Express", "Tailwind CSS", "Prisma"],
    Tools: ["Git", "Docker", "Postgres", "Vercel", "Figma", "Playwright"],
  } as Record<string, string[]>,

  // ── Experience / timeline ─────────────────────────────────────────────────
  // Newest first. Make the list empty ([]) to hide the whole section.
  experience: [
    // TODO
    {
      role: "Frontend Developer Intern",
      org: "Nordlight Studio",
      period: "Jun 2025 – Sep 2025",
      description:
        "Rebuilt the marketing site in Next.js, cutting load time by 60%, and shipped a reusable component library used across three client projects.",
    },
    {
      role: "Freelance Web Developer",
      org: "Self-employed",
      period: "2023 – now",
      description:
        "Design and build websites and booking tools for small businesses in Vilnius, from first sketch to deployment.",
    },
    {
      role: "BSc Computer Science",
      org: "Vilnius University",
      period: "2023 – 2027",
      description:
        "Coursework in algorithms, databases and distributed systems. Teaching assistant for Intro to Programming.",
    },
  ] satisfies ExperienceItem[],

  // ── Contact ───────────────────────────────────────────────────────────────
  contact: {
    message:
      "Have a project in mind, a role you think I'd fit, or just want to say hi? My inbox is open and I usually reply within a day.", // TODO
    email: "hello@example.com", // TODO
  },
  socials: [
    // TODO: your profiles. Remove any you don't use.
    { kind: "github", label: "GitHub", href: "https://github.com/your-username" },
    { kind: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/your-username" },
    { kind: "x", label: "X", href: "https://x.com/your-username" },
    { kind: "instagram", label: "Instagram", href: "https://instagram.com/your-username" },
  ] satisfies { kind: SocialKind; label: string; href: string }[],

  // ── Footer ────────────────────────────────────────────────────────────────
  builtWith: "Built with Next.js and Tailwind CSS. Hosted on Vercel.",
};

/** Resolves the public URL: env var, then Vercel's production URL, then `site.url`. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : site.url)
).replace(/\/$/, "");
