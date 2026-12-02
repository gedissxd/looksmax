import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { Marked } from "marked";

/**
 * Blog posts are Markdown files in /content/posts. The file name (without
 * .md) becomes the URL: content/posts/hello-world.md → /blog/hello-world.
 *
 * Each file starts with front matter:
 *
 *   ---
 *   title: My post
 *   date: 2026-01-31
 *   summary: One sentence shown in lists and search results.
 *   draft: true        # optional, hides the post
 *   ---
 */

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  readingMinutes: number;
};

export type Post = PostMeta & { html: string };

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const marked = new Marked({ gfm: true });

function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line
      .slice(i + 1)
      .replace(/\s+#.*$/, "")
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
    if (key) data[key] = value;
  }
  return { data, body: match[2] };
}

function readPost(slug: string): Post | null {
  const file = path.join(POSTS_DIR, `${slug}.md`);
  if (!existsSync(file)) return null;
  const { data, body } = parseFrontMatter(readFileSync(file, "utf8"));
  if (data.draft === "true") return null;
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title || slug,
    date: data.date || "1970-01-01",
    summary: data.summary || "",
    readingMinutes: Math.max(1, Math.round(words / 220)),
    html: marked.parse(body, { async: false }),
  };
}

/** All published posts, newest first. */
export function getAllPosts(): PostMeta[] {
  if (!existsSync(POSTS_DIR)) return [];
  return readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => readPost(f.replace(/\.md$/, "")))
    .filter((p): p is Post => p !== null)
    .map((p) => ({ slug: p.slug, title: p.title, date: p.date, summary: p.summary, readingMinutes: p.readingMinutes }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | null {
  return readPost(slug);
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
