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
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
      <Link href={state ? "/plan" : "/"} className="display text-2xl text-ink">
        looksmax
      </Link>
      {state && (
        <nav aria-label="Main" className="flex gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  active ? "bg-ink text-bg" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
