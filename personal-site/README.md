# Personal site

A fast, single-page personal website with a blog. Built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4.

- One data file holds all content: `src/data/site.ts`.
- Blog posts are plain Markdown files in `content/posts/`.
- Light and dark themes with a toggle that remembers the choice, and no flash of the wrong theme on load.
- Fade and slide-in on scroll, hover lift on cards. All motion turns off with `prefers-reduced-motion`.
- Every page is prerendered as static HTML. Images are served as AVIF or WebP at the right size.
- SEO built in: title and description, canonical URLs, an Open Graph image generated from your content, a favicon from your initials, `sitemap.xml`, `robots.txt` and Person structured data.

Lighthouse on a local production build: **100 / 100 / 100 / 100** on desktop, and **92–95 Performance, 100 Accessibility, 100 Best Practices, 100 SEO** on mobile.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Edits show up instantly.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Edit your content

Everything is in **`src/data/site.ts`**. Placeholder values are marked `TODO`, so search the file for `TODO` to see what's left.

| You want to change | Edit |
| --- | --- |
| Name, role, pitch, location | `name`, `initials`, `role`, `pitch`, `location`, `timezone` |
| The animated words in the hero | `taglines` |
| "Open to work" badge | `available: true` or `false` |
| Bio and quick facts | `bio` (one string per paragraph), `quickFacts` |
| Your photo | Put the image in `public/images/` and set `photo.src` and `photo.alt`. A portrait around 800×1000 works best. |
| Projects | `projects`. Screenshots go in `public/images/projects/` (16:10, about 1280×800). Leave out `live` or `code` to hide that button. |
| Skills | `skills`. Each key is a group and each value is a list of chips. Add or rename groups freely. |
| Experience | `experience`, newest first. Set it to `[]` to hide the section and its nav link. |
| Email and social links | `contact.email`, `socials` (kinds: `github`, `linkedin`, `x`, `instagram`) |
| Footer line | `builtWith` |
| Your domain | `url`. See [Site URL](#site-url) below. |

The favicon, the iOS home-screen icon and the social share image are generated from this file, so they update on their own.

**Colors and fonts.** The palette is in `src/app/globals.css` under "Color tokens", with separate dark and light values. Every pair in it passes WCAG AA contrast, so recheck contrast if you change one. Fonts (Inter for body text, Instrument Serif for headings) are set at the top of `src/app/layout.tsx`.

## Write a blog post

Add a Markdown file to `content/posts/`. The file name becomes the URL: `content/posts/my-first-post.md` is served at `/blog/my-first-post`.

```markdown
---
title: My first post
date: 2026-12-01
summary: One sentence shown in the post list and in search results.
---

Your post, in normal Markdown. **Bold**, [links](https://example.com), lists,
code blocks, quotes and images all work.
```

- Add `draft: true` to the front matter to hide a post.
- The home page shows the three newest posts. An "All posts" link appears once there are more.
- With no posts at all, the Writing section and its nav link disappear.

The three posts in there now are placeholders. Delete or rewrite them.

## Deploy

### Vercel (recommended)

1. Push this repository to GitHub.
2. On [vercel.com/new](https://vercel.com/new), import the repository.
3. This site lives in the `personal-site/` folder, so set **Root Directory** to `personal-site`. Nothing else needs configuring.
4. Click Deploy. Every push redeploys.

Vercel provides the production URL to the build, so the sitemap and share image use the right address automatically. If you move the site to its own repository, skip step 3.

### Netlify

Import the repository on Netlify, set **Base directory** to `personal-site`, and deploy. Netlify detects Next.js and sets the build command for you. Set the `NEXT_PUBLIC_SITE_URL` environment variable to your URL (see below).

### Site URL

The sitemap, canonical links and Open Graph image need your public URL. It is picked in this order:

1. The `NEXT_PUBLIC_SITE_URL` environment variable (see `.env.example`).
2. Vercel's production URL, detected automatically.
3. `url` in `src/data/site.ts`.

## Project structure

```
content/posts/          Markdown blog posts
public/images/          Your photo and project screenshots
src/data/site.ts        All site content (edit this)
src/app/
  layout.tsx            Fonts, metadata, theme script
  page.tsx              The single-page home
  blog/                 Blog index and post pages
  globals.css           Color tokens, motion, post typography
  opengraph-image.tsx   Social share image
  icon.tsx, apple-icon.tsx, sitemap.ts, robots.ts
src/components/         One component per section, plus small client pieces
                        (ThemeToggle, MobileMenu, RotatingTagline, RevealObserver, CopyEmailButton)
src/lib/posts.ts        Reads and renders the Markdown posts
```

## Accessibility notes

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and a "Skip to content" link.
- A visible focus ring on every interactive element.
- The mobile menu has `aria-expanded` and closes with Escape.
- Screen readers hear the full tagline list once instead of a changing word.
- Links that open a new tab say so to screen readers.
