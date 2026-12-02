import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-svh place-items-center px-5 text-center">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-accent-text">404</p>
        <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-6xl">Page not found</h1>
        <p className="mt-4 text-muted">That page doesn&rsquo;t exist, or it moved.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-accent-strong px-6 font-medium text-white"
        >
          Back home
        </Link>
      </div>
    </main>
  );
}
