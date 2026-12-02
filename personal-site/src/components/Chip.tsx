import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-full border border-line bg-elevated px-3 py-1 text-sm text-fg/90">{children}</li>
  );
}
