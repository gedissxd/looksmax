"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/lib/store";

const NAV = [
  { href: "/plan", label: "Today" },
  { href: "/coach", label: "Coach" },
  { href: "/profile", label: "Profile" },
];

export function SiteHeader() {
  const state = useAppState();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href={state ? "/plan" : "/"} className="flex items-center gap-2.5 text-ink">
          <span aria-hidden className="grid size-5 grid-cols-2 gap-px">
            <span className="bg-primary" />
            <span className="bg-stone" />
            <span className="bg-stone" />
            <span className="bg-scarlet" />
          </span>
          <span className="display text-[1.35rem] leading-none">looksmax</span>
        </Link>
        {state && (
          <nav aria-label="Main" className="flex h-full">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center px-3 text-sm font-semibold transition-colors sm:px-4 ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 -bottom-px h-0.5 transition-colors sm:inset-x-4 ${active ? "bg-primary" : "bg-transparent"}`}
                  />
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
