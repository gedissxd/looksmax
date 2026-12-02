"use client";

import { useEffect, useState } from "react";

/** Cycles through short phrases. Holds still for prefers-reduced-motion. */
export function RotatingTagline({ items, interval = 2600 }: { items: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const start = () => {
      window.clearInterval(timer);
      if (!reduce.matches) timer = window.setInterval(() => setIndex((i) => (i + 1) % items.length), interval);
    };
    start();
    reduce.addEventListener("change", start);
    return () => {
      window.clearInterval(timer);
      reduce.removeEventListener("change", start);
    };
  }, [items.length, interval]);

  return (
    <span className="inline-flex items-center gap-2">
      {/* Screen readers get the full list once instead of a changing word. */}
      <span className="sr-only">{items.join(", ")}</span>
      <span aria-hidden="true" className="relative inline-block overflow-hidden align-bottom">
        <span key={index} className="animate-tagline inline-block text-accent-text">
          {items[index]}
        </span>
      </span>
      <span aria-hidden="true" className="inline-block h-[1.1em] w-[2px] translate-y-[1px] bg-accent motion-safe:animate-pulse" />
    </span>
  );
}
