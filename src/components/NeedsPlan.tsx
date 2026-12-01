import Link from "next/link";

/** Shown on pages that need a plan before they can be useful. */
export function NeedsPlan({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-xl pt-20 text-center">
      <h1 className="display text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{text}</p>
      <Link
        href="/onboarding"
        className="mt-8 inline-block bg-primary px-8 py-4 text-lg font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px"
      >
        Build my plan
      </Link>
    </div>
  );
}
