---
title: My checklist for a 100 Lighthouse score
date: 2026-08-02
summary: The short list of things I check before shipping any site, and why each one matters.
---

<!-- TODO: placeholder post. Replace it with your own writing or delete this file. -->

Most performance wins are boring. Here's the list I run through before I call a site done.

1. **Serve images in modern formats at the right size.** `next/image` does this for you, as long as you pass a sensible `sizes`.
2. **Self-host fonts and subset them.** Fewer bytes, no layout shift.
3. **Ship less JavaScript.** Server components by default; client components only where there's interaction.
4. **Don't animate your LCP element in from `opacity: 0`.** It delays the paint the metric is measuring.
5. **Check contrast in both themes.** Accessibility scores drop quietly when a dark-mode color is a shade too dim.

> Measure on a throttled mobile profile, not your laptop on Wi-Fi.

That's it. None of it is clever, and all of it adds up.
