---
title: What building a no-account app taught me about state
date: 2026-10-14
summary: Keeping everything in the browser made Looksmax simpler to run and harder to build. Here's what worked.
---

<!-- TODO: placeholder post. Replace it with your own writing or delete this file. -->

When I started [Looksmax](https://looksmax-zeta.vercel.app), I made one rule: no accounts. Your plan, your progress and even your photos stay on your device.

That rule removed a whole backend, but it moved a lot of work into the browser.

## localStorage is a database now

Once your app's state lives in `localStorage`, you have to treat it like a database:

- **Version the schema.** Every saved object gets a `version` field so old data can be migrated instead of crashing the app.
- **Validate on read.** Users edit things, browsers clear things. Parse defensively.
- **Keep big blobs elsewhere.** Photos went to IndexedDB; `localStorage` only holds small JSON.

## Backups are a feature

With no server, losing a phone means losing everything. A one-click "download backup" file that restores on any device turned out to be essential, not a nice-to-have.

```ts
const backup = { version: 3, plan, progress, checkIns, photos };
download(JSON.stringify(backup), "looksmax-backup.json");
```

## Would I do it again?

Yes. It's free to host, private by default and fast. Next time I'd design the storage layer first instead of bolting it on.
