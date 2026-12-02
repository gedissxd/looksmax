import { site } from "@/data/site";
import { CopyEmailButton } from "./CopyEmailButton";
import { MailIcon, SocialIcon } from "./Icons";

export function Contact({ eyebrow }: { eyebrow: string }) {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div
          data-reveal
          className="relative isolate overflow-hidden rounded-[2rem] border border-line bg-elevated px-6 py-14 text-center sm:px-12 sm:py-20"
        >
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_45%_70%_at_50%_0%,rgb(124_92_255/0.28),transparent)]" />
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text">{eyebrow}</p>
          <h2 id="contact-heading" className="font-display text-5xl leading-none tracking-tight sm:text-7xl">
            Let&rsquo;s talk.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">{site.contact.message}</p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a
              href={`mailto:${site.contact.email}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent-strong px-6 font-medium text-white shadow-[0_8px_30px_-8px] shadow-accent/60 transition hover:-translate-y-0.5 hover:brightness-110"
            >
              <MailIcon width={18} height={18} />
              {site.contact.email}
            </a>
            <CopyEmailButton email={site.contact.email} />
          </div>

          <ul className="mt-10 flex justify-center gap-3" aria-label="Social profiles">
            {site.socials.map((s) => (
              <li key={s.kind}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={`${s.label} (opens in a new tab)`}
                  className="grid size-12 place-items-center rounded-full border border-line text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-fg"
                >
                  <SocialIcon kind={s.kind} />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted">
            {site.location} · {site.timezone}
          </p>
        </div>
      </div>
    </section>
  );
}
