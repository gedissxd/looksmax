"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAppState } from "@/lib/store";

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    {d}
  </svg>
);

const NAV = [
  {
    href: "/plan",
    label: "Today",
    icon: icon(<path d="M4 5h16v15H4zM4 9h16M8 3v4m8-4v4m-8 7 2.5 2.5L16 12" strokeLinejoin="round" />),
  },
  {
    href: "/coach",
    label: "Coach",
    icon: icon(<path d="M4 5h16v11H9l-5 4z" strokeLinejoin="round" />),
  },
  {
    href: "/photos",
    label: "Photos",
    icon: icon(
      <>
        <path d="M3 7h4l2-3h6l2 3h4v13H3z" strokeLinejoin="round" />
        <path d="M12 9.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
      </>,
    ),
  },
  {
    href: "/shop",
    label: "Shopping",
    icon: icon(<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" strokeLinejoin="round" />),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: icon(
      <>
        <path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" />
        <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
      </>,
    ),
  },
];

export function SiteHeader() {
  const state = useAppState();
  const pathname = usePathname();

  return (
    <>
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
            <nav aria-label="Main" className="hidden h-full sm:flex">
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex items-center px-3 text-sm font-semibold transition-colors lg:px-4 ${
                      active ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-3 -bottom-px h-0.5 transition-colors lg:inset-x-4 ${active ? "bg-primary" : "bg-transparent"}`}
                    />
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {state && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 sm:hidden"
        >
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[0.7rem] font-semibold transition-colors ${
                  active ? "text-primary" : "text-muted"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute inset-x-4 top-0 h-0.5 ${active ? "bg-primary" : "bg-transparent"}`}
                />
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
